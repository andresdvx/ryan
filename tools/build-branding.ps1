param()
$ErrorActionPreference = "Stop"
Add-Type -AssemblyName System.Drawing
$root = Split-Path $PSScriptRoot -Parent
$icons = Join-Path $root "src-tauri/icons"
$installer = Join-Path $root "src-tauri/installer"
New-Item -ItemType Directory -Force $icons, $installer | Out-Null

function New-Canvas([int]$Width, [int]$Height) {
    $bitmap = New-Object Drawing.Bitmap $Width, $Height
    $graphics = [Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.TextRenderingHint = [Drawing.Text.TextRenderingHint]::AntiAliasGridFit
    return @{ Bitmap = $bitmap; Graphics = $graphics }
}

function Draw-Panda($Graphics, [float]$X, [float]$Y, [float]$Size) {
    $state = $Graphics.Save()
    $Graphics.TranslateTransform($X, $Y)
    $Graphics.ScaleTransform(($Size / 256), ($Size / 256))
    $ink = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#20263c"))
    $white = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#fffaf2"))
    $pink = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#f19a9d"))
    try {
        $Graphics.FillEllipse($ink, 28, 25, 65, 70)
        $Graphics.FillEllipse($ink, 163, 25, 65, 70)
        $Graphics.FillEllipse($white, 30, 48, 196, 176)
        $Graphics.FillEllipse($ink, 63, 100, 49, 61)
        $Graphics.FillEllipse($ink, 144, 100, 49, 61)
        $Graphics.FillEllipse($white, 85, 115, 12, 15)
        $Graphics.FillEllipse($white, 159, 115, 12, 15)
        $Graphics.FillEllipse($pink, 51, 162, 31, 16)
        $Graphics.FillEllipse($pink, 174, 162, 31, 16)
        $Graphics.FillEllipse($ink, 116, 153, 24, 16)
        $pen = New-Object Drawing.Pen ([Drawing.ColorTranslator]::FromHtml("#20263c")), 5
        $pen.StartCap = $pen.EndCap = [Drawing.Drawing2D.LineCap]::Round
        try {
            $Graphics.DrawArc($pen, 108, 157, 20, 25, 0, 90)
            $Graphics.DrawArc($pen, 128, 157, 20, 25, 90, 90)
        } finally { $pen.Dispose() }
    } finally {
        $ink.Dispose(); $white.Dispose(); $pink.Dispose()
        $Graphics.Restore($state)
    }
}

# A transparent, scalable source mark; no fonts or external artwork are needed.
$canvas = New-Canvas 512 512
try {
    $canvas.Graphics.Clear([Drawing.Color]::Transparent)
    $brush = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#df5365"))
    try { $canvas.Graphics.FillEllipse($brush, 12, 12, 488, 488) } finally { $brush.Dispose() }
    Draw-Panda $canvas.Graphics 36 36 440
    $canvas.Bitmap.Save((Join-Path $icons "icon.png"), [Drawing.Imaging.ImageFormat]::Png)
} finally { $canvas.Graphics.Dispose(); $canvas.Bitmap.Dispose() }

# ICO with PNG frames: Windows chooses the sharpest size for each shell surface.
$source = [Drawing.Image]::FromFile((Join-Path $icons "icon.png"))
$frames = @()
try {
    foreach ($size in @(16, 24, 32, 48, 64, 128, 256)) {
        $canvas = New-Canvas $size $size
        $stream = New-Object IO.MemoryStream
        try {
            $canvas.Graphics.InterpolationMode = [Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
            $canvas.Graphics.DrawImage($source, 0, 0, $size, $size)
            $canvas.Bitmap.Save($stream, [Drawing.Imaging.ImageFormat]::Png)
            $frames += @{ Size = $size; Bytes = $stream.ToArray() }
        } finally { $stream.Dispose(); $canvas.Graphics.Dispose(); $canvas.Bitmap.Dispose() }
    }
} finally { $source.Dispose() }
$stream = [IO.File]::Create((Join-Path $icons "icon.ico"))
$writer = New-Object IO.BinaryWriter $stream
try {
    $writer.Write([uint16]0); $writer.Write([uint16]1); $writer.Write([uint16]$frames.Count)
    $offset = 6 + 16 * $frames.Count
    foreach ($frame in $frames) {
        $dimension = if ($frame.Size -eq 256) { 0 } else { $frame.Size }
        $writer.Write([byte]$dimension); $writer.Write([byte]$dimension)
        $writer.Write([byte]0); $writer.Write([byte]0)
        $writer.Write([uint16]1); $writer.Write([uint16]32)
        $writer.Write([uint32]$frame.Bytes.Length); $writer.Write([uint32]$offset)
        $offset += $frame.Bytes.Length
    }
    foreach ($frame in $frames) { $writer.Write([byte[]]$frame.Bytes) }
} finally { $writer.Dispose(); $stream.Dispose() }

function Save-InstallerArt([string]$Name, [int]$Width, [int]$Height, [bool]$Sidebar) {
    $canvas = New-Canvas $Width $Height
    $g = $canvas.Graphics
    $cream = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#fffaf2"))
    $muted = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#bfc5da"))
    $accent = New-Object Drawing.SolidBrush ([Drawing.ColorTranslator]::FromHtml("#df5365"))
    $font = New-Object Drawing.Font "Segoe UI", 27, ([Drawing.FontStyle]::Bold), ([Drawing.GraphicsUnit]::Pixel)
    $small = New-Object Drawing.Font "Segoe UI", 10, ([Drawing.FontStyle]::Regular), ([Drawing.GraphicsUnit]::Pixel)
    try {
        $g.Clear([Drawing.ColorTranslator]::FromHtml("#20263c"))
        if ($Sidebar) {
            $g.FillEllipse($accent, -80, 130, 280, 280)
            $g.DrawString("Ryan", $font, $cream, 18, 25)
            $g.DrawString("DESKTOP COMPANION", $small, $muted, 20, 65)
            Draw-Panda $g 1 133 162
            $g.FillRectangle($cream, 20, 104, 30, 3)
        } else {
            Draw-Panda $g 3 1 56
            $g.DrawString("Ryan", $font, $cream, 64, 10)
        }
        # Explicit 24-bit BMPs are compatible with NSIS Modern UI.
        $bitmap = $canvas.Bitmap.Clone(
            (New-Object Drawing.Rectangle 0, 0, $Width, $Height),
            [Drawing.Imaging.PixelFormat]::Format24bppRgb
        )
        try { $bitmap.Save((Join-Path $installer $Name), [Drawing.Imaging.ImageFormat]::Bmp) }
        finally { $bitmap.Dispose() }
    } finally {
        $font.Dispose(); $small.Dispose(); $cream.Dispose(); $muted.Dispose(); $accent.Dispose()
        $g.Dispose(); $canvas.Bitmap.Dispose()
    }
}

Save-InstallerArt "sidebar.bmp" 164 314 $true
Save-InstallerArt "header.bmp" 150 57 $false
Write-Host "Branding generado: icon.png, icon.ico, sidebar.bmp y header.bmp."
