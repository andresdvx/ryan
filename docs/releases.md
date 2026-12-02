# Instalador, ejecutable y actualizaciones de Ryan

## Qué está preparado

- Instalador **NSIS para Windows x64**, en español e inglés y para el usuario actual.
- Ejecutable `.exe` independiente, sin instalador, con un modo de distribución distinto.
- Actualizador oficial de Tauri con HTTPS, firma obligatoria y vinculación entre firma y versión.
- Búsqueda y descarga automáticas; **instalación y reinicio solo cuando el usuario lo solicita**.
- Workflow `.github/workflows/release.yml`: al subir un tag `vX.Y.Z` ejecuta pruebas, compila ambos formatos y prepara un **borrador** de Release con los archivos.

No se ha configurado una clave de producción ni publicado una Release automáticamente al modificar este proyecto. Es necesario completar la configuración siguiente en el repositorio público `andresdvx/ryan`.

## Identidad visual de Windows

El ejecutable, el instalador, el desinstalador y el acceso directo usan el icono de
Ryan: una marca de panda sobre fondo coral. El asistente NSIS incluye una portada
y una cabecera propias, en azul oscuro, crema y coral. Conserva los textos nativos
en español e inglés y la opción de crear un acceso directo en su pantalla final.

Los recursos ya están incluidos en el repositorio; compilar no requiere generarlos.
Para regenerarlos o ajustar sus colores y dibujo, modifica y ejecuta en Windows:

```powershell
./tools/build-branding.ps1
```

El script genera `src-tauri/icons/icon.png`, un `icon.ico` con siete tamaños
(16–256 px), y los BMP de 24 bits de `src-tauri/installer/`. Estos se configuran en
`src-tauri/tauri.conf.json`. No modifica el identificador de la aplicación ni el
comportamiento del actualizador.

`src-tauri/build.rs` incrusta explícitamente ese mismo ICO en el ejecutable de
Windows (instalado y standalone) y vuelve a generar el recurso cuando cambia el
archivo, incluso si Cargo reutiliza una compilación anterior. El acceso directo
del instalador toma su icono de ese ejecutable. Si Windows muestra un icono viejo
después de actualizar, vuelve a crear el acceso directo y reinicia el Explorador
de Windows para refrescar su caché.

## 1. Preparación de herramientas

En Windows, con Rust estable reciente, las Build Tools C++ de Visual Studio y Node.js 22 o posterior:

```powershell
npm ci --prefix tools/release --no-audit --no-fund
node tools/release/node_modules/@tauri-apps/cli/tauri.js --version
```

La versión de la CLI queda fijada en `tools/release/package-lock.json`. El script de compilación enlaza el runtime de C estáticamente. El instalador descarga WebView2 si no está disponible; el `.exe` independiente necesita que ese runtime ya esté instalado.

## 2. Crear la clave de actualizaciones UNA SOLA VEZ

Hazlo en tu equipo, fuera del repositorio, y guarda una copia segura de la clave y su contraseña:

```powershell
New-Item -ItemType Directory -Force "$env:USERPROFILE\.tauri" | Out-Null
node tools/release/node_modules/@tauri-apps/cli/tauri.js signer generate --write-keys "$env:USERPROFILE\.tauri\ryan.key"
```

Se crean `ryan.key` (privada) y `ryan.key.pub` (pública). El generador permite establecer una contraseña. No sobrescribas una clave existente.

- **Nunca subas ni pegues la clave privada en el código, commits, incidencias, chats o capturas.**
- El contenido de `.pub` es el texto base64 de Tauri: no uses la ruta al archivo ni lo decodifiques.
- No regeneres la clave por versión. Los Ryan ya instalados solo confiarán en la clave pública con la que se compilaron.
- Si pierdes la privada, no podrás firmar actualizaciones para esas instalaciones. Rotarla necesita una migración firmada con la clave anterior.
- La firma de actualización no es un certificado Authenticode de editor de Windows.

## 3. Configurar GitHub

En el repositorio, entra en **Settings → Secrets and variables → Actions**:

| Tipo | Nombre | Contenido |
| --- | --- | --- |
| Variable de repositorio | `RYAN_UPDATER_PUBLIC_KEY` | Contenido completo de `ryan.key.pub`. |
| Secret | `TAURI_SIGNING_PRIVATE_KEY` | Contenido completo de `ryan.key`, no una ruta de tu equipo. |
| Secret | `TAURI_SIGNING_PRIVATE_KEY_PASSWORD` | Contraseña de la privada. Puede quedar sin configurar si la clave no tiene contraseña. |

El workflow necesita permiso para escribir Releases; lo solicita únicamente en el trabajo que crea el borrador. No se ejecuta en pull requests. Las descargas del repositorio deben ser públicas: **no se incrusta ningún token de GitHub en Ryan**.

El endpoint está fijado en `src-tauri/tauri.conf.json`:

```text
https://github.com/andresdvx/ryan/releases/latest/download/latest.json
```

Si cambias de repositorio, actualiza también el origen permitido en `src-tauri/src/updates.rs`, el enlace de `ui/updates.js`, `REPOSITORY` en `tools/release-utils.mjs` y los enlaces de documentación antes de distribuir la primera versión.

## 4. Publicar una versión

1. Actualiza **ambas** versiones, sin `v`, con el mismo SemVer:
   - `src-tauri/Cargo.toml` → `[package].version`.
   - `src-tauri/tauri.conf.json` → `version`.
2. Comprueba, por ejemplo para `0.2.0`:

   ```powershell
   node tools/release.mjs version v0.2.0
   cargo check --workspace
   ```

   Incluye también el `Cargo.lock` actualizado en el commit: la compilación de distribución usa `--locked`.

3. Haz el commit y sube el tag correspondiente:

   ```powershell
   git tag v0.2.0
   git push origin v0.2.0
   ```

4. Revisa el workflow **Windows release**. Si faltan claves, las versiones no coinciden o falla una prueba/firma, no se publica el paquete.
5. En **Releases**, revisa el borrador, añade las notas y publica **solo cuando todos los activos estén cargados**. Marca la versión estable como la última Release.

Archivos de ejemplo:

```text
Ryan-v0.2.0-windows-x64-setup.exe
Ryan-v0.2.0-windows-x64.exe
Ryan-v0.2.0-windows-x64-setup.exe.sig
latest.json
SHA256SUMS.txt
```

`latest.json` apunta **solo al instalador firmado**, no al `.exe` sin instalador. Contiene la firma, no su ruta. Antes de generarlo, el script verifica criptográficamente el instalador, el comentario firmado y que la versión firmada coincide con la versión anunciada. Una clave pública equivocada detiene el empaquetado.

Las prereleases (por ejemplo `v0.2.0-beta.1`) se marcan como tales y no sustituyen el canal estable de `/releases/latest`. No sobrescribas activos ni reutilices tags publicados: usa una versión nueva. Un borrador no activa actualizaciones en clientes.

`workflow_dispatch` permite compilar y descargar los artefactos de Actions sin crear una Release. Requiere las mismas claves.

## 5. Compilar localmente

### Instalador y `.exe` de prueba, sin actualizaciones

```powershell
./tools/build-release.ps1 -WithoutUpdater
```

No necesitas claves para esto. Genera ambos `.exe` y los checksums en `dist/`, pero no genera `latest.json` ni la firma de actualización. Es útil para probar el instalador sin distribuir una clave de prueba a usuarios.

### Paquete firmado para distribución

Configura estas variables **solo en tu terminal local**, sin guardar la privada en el repositorio:

```powershell
$env:RYAN_UPDATER_PUBLIC_KEY = (Get-Content "$env:USERPROFILE\.tauri\ryan.key.pub" -Raw).Trim()
$env:TAURI_SIGNING_PRIVATE_KEY = "$env:USERPROFILE\.tauri\ryan.key"
# Si la privada está cifrada, establece TAURI_SIGNING_PRIVATE_KEY_PASSWORD
# sin incluir la contraseña en un script versionado ni compartirla.
./tools/build-release.ps1
```

Tauri acepta una ruta local en `TAURI_SIGNING_PRIVATE_KEY`; en GitHub debes usar el **contenido**, porque esa ruta no existe en el runner.

La carpeta de salida debe estar vacía: no se eliminan ni mezclan archivos de otras compilaciones. Para otra ubicación:

```powershell
./tools/build-release.ps1 -OutputDirectory dist/otra-compilacion
```

El script ejecuta pruebas por defecto. `-SkipTests` existe solo para pruebas locales de empaquetado; no se usa en el workflow. Las claves no aparecen en la salida del script.

### Por qué se compilan dos ejecutables

`RYAN_DISTRIBUTION=installed` permite el actualizador; `standalone` lo desactiva. El script compila y empaqueta primero el instalador y después vuelve a compilar el `.exe` independiente. Copiar el `.exe` de desarrollo no equivale a preparar la edición de distribución.

Los ajustes siguen en `%APPDATA%\ZenPet` y las API keys en el Administrador de credenciales. No se cambia el identificador `com.zenpet.app` ni se borran esos datos al actualizar.

## 6. Pruebas

```powershell
cargo test --workspace --locked
npm ci --prefix tools/release --no-audit --no-fund
node --test tools/release-utils.test.mjs
```

Las pruebas incluyen una clave y firma efímeras generadas con la CLI real, alteraciones de archivos/comentarios, clave equivocada, intento de anunciar otra versión y coherencia de versiones. Las claves de prueba se eliminan al terminar y no se publican.

Con Playwright disponible en `NODE_PATH`, `node tools/test-productivity.cjs` comprueba también la UI de actualizaciones: no instala sin clic, no ejecuta HTML de las notas, protege borradores y deshabilita la instalación en la edición sin instalador.

Antes de distribuir al público, prueba en una máquina o VM Windows limpia:

1. Instalar una versión firmada de prueba con WebView2 presente y ausente.
2. Abrirla como usuario normal; confirmar accesos y desinstalación.
3. Publicar una versión **superior**, firmada con la misma clave, en un repositorio de pruebas configurado para ese fin.
4. Comprobar descarga, confirmación de reinicio y conservación de datos.
5. Rechazar una actualización con firma o versión manipuladas.
6. Confirmar que el `.exe` independiente no ejecuta un instalador al actualizar.

No ejecutes instaladores ficticios ni uses las claves efímeras de las pruebas para publicar versiones de producción.
