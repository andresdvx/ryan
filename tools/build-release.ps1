param(
    [string]$Tag = "",
    [string]$OutputDirectory = "dist",
    [switch]$WithoutUpdater,
    [switch]$SkipTests
)
$ErrorActionPreference = "Stop"
$root = Split-Path $PSScriptRoot -Parent
Push-Location $root
$savedMode = $env:RYAN_DISTRIBUTION
$savedKey = $env:RYAN_UPDATER_PUBLIC_KEY
$savedFlags = $env:RUSTFLAGS
$configuration = $null
try {
    $version = & node tools/release.mjs version $Tag
    if ($LASTEXITCODE -ne 0) { throw "No se pudo validar la versión." }
    $version = $version.Trim()
    if (-not $WithoutUpdater) {
        if (-not $env:TAURI_SIGNING_PRIVATE_KEY -or -not $env:RYAN_UPDATER_PUBLIC_KEY) {
            throw "Configura TAURI_SIGNING_PRIVATE_KEY y RYAN_UPDATER_PUBLIC_KEY. Para un paquete local sin actualizaciones usa -WithoutUpdater."
        }
        & node tools/release.mjs validate-key
        if ($LASTEXITCODE -ne 0) { throw "La clave pública no es válida." }
    }
    $out = if ([IO.Path]::IsPathRooted($OutputDirectory)) { [IO.Path]::GetFullPath($OutputDirectory) } else { [IO.Path]::GetFullPath((Join-Path $root $OutputDirectory)) }
    New-Item -ItemType Directory -Path $out -Force | Out-Null
    # No mezcla activos de versiones anteriores ni sobrescribe una versión ya preparada.
    if (@(Get-ChildItem -LiteralPath $out -Force).Count -ne 0) { throw "La carpeta de salida debe estar vacía: $out" }
    if (-not $SkipTests) {
        & cargo test --workspace --locked --quiet
        if ($LASTEXITCODE -ne 0) { throw "Fallaron las pruebas de Rust." }
    }
    if (-not (Test-Path tools/release/node_modules/@tauri-apps/cli/tauri.js)) {
        & npm ci --prefix tools/release --no-audit --no-fund
        if ($LASTEXITCODE -ne 0) { throw "No pude instalar la CLI fijada de Tauri." }
    }
    $tempRoot = Join-Path $env:LOCALAPPDATA "Temp/opencode/ryan-release"
    New-Item -ItemType Directory -Path $tempRoot -Force | Out-Null
    $configuration = Join-Path $tempRoot ("build-" + [Guid]::NewGuid().ToString() + ".json")
    $pubkey = if ($WithoutUpdater) { "" } else { $env:RYAN_UPDATER_PUBLIC_KEY.Trim() }
    $configJson = @{
        bundle = @{ createUpdaterArtifacts = (-not $WithoutUpdater) }
        plugins = @{ updater = @{ pubkey = $pubkey; requireSignedVersion = $true } }
    } | ConvertTo-Json -Depth 8
    [IO.File]::WriteAllText($configuration, $configJson, [Text.UTF8Encoding]::new($false))
    # Estática para no exigir las herramientas de Visual C++ en el equipo del usuario.
    $env:RUSTFLAGS = (($savedFlags + " -C target-feature=+crt-static").Trim())
    $env:RYAN_DISTRIBUTION = "installed"
    $env:RYAN_UPDATER_PUBLIC_KEY = $pubkey
    & node tools/release/node_modules/@tauri-apps/cli/tauri.js build --target x86_64-pc-windows-msvc --bundles nsis --config $configuration -- --locked
    if ($LASTEXITCODE -ne 0) { throw "Falló la compilación del instalador." }
    $metadata = & cargo metadata --no-deps --format-version 1 | ConvertFrom-Json
    if ($LASTEXITCODE -ne 0) { throw "No pude localizar la carpeta de compilación." }
    $target = $metadata.target_directory
    $release = Join-Path $target "x86_64-pc-windows-msvc/release"
    $pattern = "_" + [regex]::Escape($version) + "_x64-setup\.exe$"
    $installers = @(Get-ChildItem -Path (Join-Path $release "bundle/nsis") -Filter "*-setup.exe" | Where-Object { $_.Name -match $pattern })
    if ($installers.Count -ne 1) { throw "Se esperaba exactamente un instalador NSIS." }
    $installerName = "Ryan-v$version-windows-x64-setup.exe"
    Copy-Item -LiteralPath $installers[0].FullName -Destination (Join-Path $out $installerName)
    if (-not $WithoutUpdater) {
        Copy-Item -LiteralPath ($installers[0].FullName + ".sig") -Destination (Join-Path $out ($installerName + ".sig"))
    }
    # Una compilación distinta impide que el .exe sin instalador ejecute un setup para actualizarse.
    $env:RYAN_DISTRIBUTION = "standalone"
    & cargo build --release --locked --target x86_64-pc-windows-msvc -p ryan
    if ($LASTEXITCODE -ne 0) { throw "Falló la compilación del ejecutable sin instalador." }
    Copy-Item -LiteralPath (Join-Path $release "ryan.exe") -Destination (Join-Path $out "Ryan-v$version-windows-x64.exe")
    if ($WithoutUpdater) {
        & node tools/release.mjs checksums $out
    } else {
        & node tools/release.mjs manifest $out $version
    }
    if ($LASTEXITCODE -ne 0) { throw "Falló la validación de los artefactos. No publiques esta carpeta." }
    Write-Output "Preparado en $out"
    if ($WithoutUpdater) { Write-Warning "Paquete local SIN actualizaciones automáticas. No contiene latest.json ni firma de actualización." }
} finally {
    $env:RYAN_DISTRIBUTION = $savedMode
    $env:RYAN_UPDATER_PUBLIC_KEY = $savedKey
    $env:RUSTFLAGS = $savedFlags
    if ($configuration -and (Test-Path -LiteralPath $configuration)) { Remove-Item -LiteralPath $configuration }
    Pop-Location
}
