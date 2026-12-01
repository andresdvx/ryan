# Ryan

Un asistente personal con IA que vive en tu escritorio de Windows como un compañero animado. Haz clic en él (o pulsa un atajo), abre el chat y pídele cosas: abrir programas, poner música, ordenar tus archivos, recordarte algo, buscar en internet o incluso mirar una ventana y explicarte qué muestra.

Está escrito en **Rust** con **Tauri 2**, y puede usar **Gemini, Claude, OpenAI** o **modelos locales con Ollama** (sin API key).

<p align="center">
  <img src="docs/images/chat.png" alt="Ryan ayudando a organizar el día con un resumen de tareas pendientes y recordatorios" width="880">
</p>

> Las capturas muestran la interfaz actual con **datos ficticios de demostración**. No contienen conversaciones, archivos ni cuentas reales. Los proveedores y modelos visibles son ejemplos de configuración, no recomendaciones.

## Índice

- [Funcionalidades en imágenes](#funcionalidades-en-imágenes)
- [Qué puede hacer](#qué-puede-hacer)
- [Seguridad](#seguridad)
- [Requisitos](#requisitos)
- [Descarga](#descarga)
- [Actualizaciones](#actualizaciones)
- [Configuración](#configuración)
- [Ejecución](#ejecución)
- [Uso](#uso)
- [Modelos locales con Ollama](#modelos-locales-con-ollama)
- [Dónde se guardan tus datos](#dónde-se-guardan-tus-datos)
- [Personalizar](#personalizar)
- [Estructura del proyecto](#estructura-del-proyecto)
- [Desarrollo](#desarrollo)
- [Problemas frecuentes](#problemas-frecuentes)

<a id="capturas"></a>

## Funcionalidades

Estas son algunas cosas que puedes hacer con Ryan, con ejemplos de cómo aparecen en la aplicación.

### Arrastrar archivos: analizar, resumir o convertir

Arrastra un archivo desde el Explorador o el escritorio: sobre el personaje aparecen tres zonas. Suéltalo en **Analizar**, **Resumir** o **Convertir** según lo que necesites. También puedes soltarlo sobre el personaje o el chat para abrir el menú completo.

<img src="docs/images/arrastrar-archivos.png" alt="Barra que aparece al arrastrar un archivo, con zonas para Analizar, Resumir y Convertir" width="340">

### Analizar documentos

Suelta un PDF, un documento de Office, una imagen o un archivo de texto en **Analizar**. Ryan puede explicar su contenido, identificar puntos importantes y responder preguntas sobre él. El contenido se procesa con el proveedor de IA que tengas configurado; con Ollama se queda en tu equipo.

<img src="docs/images/analizar-archivo.png" alt="Análisis de un PDF de ejemplo con avances del proyecto, puntos importantes y un riesgo por revisar" width="880">

### Resumir archivos

Suelta un documento en **Resumir** para obtener una versión breve con las ideas principales. Por ejemplo, convierte unas notas de reunión en una lista de acuerdos y próximos pasos.

<img src="docs/images/resumir-archivo.png" alt="Resumen de unas notas de reunión, con próximos pasos y una decisión pendiente" width="880">

### Convertir y optimizar archivos

Suelta un archivo en **Convertir** y elige entre los formatos compatibles. Según el archivo, puedes convertir imágenes, exportar documentos a PDF, pasar CSV a JSON, comprimir en ZIP o extraer su contenido. En imágenes también puedes reducir peso o tamaño y quitar metadatos.

El resultado se guarda en el Escritorio o en la carpeta que elijas. **No sobrescribe el archivo original.**

<table>
  <tr>
    <td><img src="docs/images/convertir-archivo.png" alt="Opciones reales para convertir una imagen PNG a JPG, WebP, PDF y otros formatos, y optimizarla" width="380"></td>
    <td><img src="docs/images/conversion-lista.png" alt="Conversión de ejemplo terminada, con el JPG guardado en el Escritorio y el original conservado" width="380"></td>
  </tr>
</table>

### Reproducir música en Spotify

Pídele: **«Reproduce (canción) en Spotify»**, sustituyendo `(canción)` por el título o artista que quieras escuchar. Ryan puede buscarla y reproducirla en la app de escritorio de Spotify. Desde el chat puedes pausar, retroceder o pasar a la siguiente pista.

<img src="docs/images/musica.png" alt="Petición Reproduce (canción) en Spotify, confirmación de reproducción y controles de música en el chat" width="880">

### Recordatorios recurrentes y cuenta atrás

Pídele **«Recuérdame descansar en 20 minutos»** o crea un aviso manualmente en **Pendientes**. Consulta cuánto falta, programa una hora concreta y cancela los avisos que ya no necesites.

También puedes pedir **«Recuérdame beber agua cada dos horas»** o **«Recuérdame revisar el proyecto cada viernes a las 09:00»**. El selector **Repetir** ofrece intervalos, todos los días, de lunes a viernes o un día de la semana. Cancelar un aviso recurrente cancela también sus próximas repeticiones.

Se guardan en disco. Con Ryan cerrado no se emiten avisos: al volver se muestra una sola ocurrencia atrasada y se calcula la siguiente, sin acumular notificaciones. Las repeticiones de calendario usan la hora local; si una hora no existe por el cambio de horario, esa fecha se omite.

<img src="docs/images/recordatorios.png" alt="Formulario de recordatorios y lista de avisos para descansar, revisar una propuesta y hacer una llamada" width="880">

### Temporizador de enfoque y descansos

En **Hoy → Enfoque y descansos**, configura un bloque de trabajo de 1–180 minutos y una pausa de 1–60 minutos. Puedes iniciar, pausar, reanudar o finalizar. La cuenta no depende de tener el chat abierto y su estado se guarda al cerrar Ryan.

Al terminar, Ryan avisa y deja preparado el siguiente bloque: **los descansos y las nuevas sesiones se inician manualmente**. El contador muestra los bloques de enfoque completados acumulados. Si una sesión venció con Ryan cerrado, se avisa una vez al volver.

El temporizador no altera tu modo ni tus preferencias. El botón **Modo Concentración** activa el modo silencioso existente; vuelve a Normal desde **Modo** cuando quieras. Si los sonidos están desactivados, el aviso sigue siendo visual.

<img src="docs/images/enfoque.png" alt="Temporizador circular de enfoque con duración de trabajo y descanso, sesiones completadas y controles de inicio, pausa y finalización" width="880">

### Rutinas personalizadas

En **Hoy → Mis rutinas**, crea y ordena hasta 8 pasos por rutina: abrir aplicaciones permitidas, abrir páginas HTTPS, reproducir música en Spotify, crear un recordatorio o consultar tareas, recordatorios y estado del equipo. Puedes guardar hasta 20 rutinas, editarlas y eliminarlas.

Por ejemplo: **abrir tu aplicación de trabajo → consultar tareas → recordarte una pausa**. Guardar una rutina no la ejecuta: primero pulsa **Revisar y ejecutar** y después confirma la lista de pasos.

Las rutinas funcionan sin una llamada a la IA: cada paso pasa por el mismo validador, permisos, confirmaciones y registro que las herramientas del chat. Si falla o cancelas un paso, la rutina se detiene. **Detener tras el paso actual** impide iniciar el siguiente; los pasos anteriores no se revierten automáticamente. No hay ejecución programada ni al iniciar Windows, y no se admiten comandos, borrados o control de otras ventanas.

<img src="docs/images/rutinas.png" alt="Rutina Empezar mi jornada con pasos ordenados y controles para revisar y ejecutar, editar o eliminar" width="880">

### Tareas y avances parciales

Pídele **«Agrega preparar la propuesta a mis tareas»**. Guarda pendientes sin hora, márcalos como hechos o indica que están empezados con una nota de lo que falta. También puedes gestionarlos desde **Pendientes**.

<img src="docs/images/tareas.png" alt="Lista de tareas con un pendiente, una tarea parcial con nota y otra completada" width="880">

### Organizar el Escritorio

Pídele **«Organiza mi Escritorio en carpetas según el tipo de archivo»**. Ryan puede agrupar los archivos y mostrar qué cambió, sin borrarlos. Puedes solicitar deshacer desde el registro, con confirmación.

<img src="docs/images/organizar-escritorio.png" alt="Organización del Escritorio en Documentos, Imágenes, Comprimidos y Otros, con resultado y opción de deshacer" width="880">

### Crear carpetas y mover documentos

Pídele **«Crea una carpeta Proyecto en Documentos y mueve allí propuesta.pdf de Descargas»**. Ryan permite crear, buscar, copiar, mover y renombrar dentro de Escritorio, Documentos y Descargas. Las acciones que lo requieren pasan por confirmación.

<img src="docs/images/organizar-carpetas.png" alt="Creación de una carpeta Proyecto y traslado de una propuesta desde Descargas a Documentos" width="880">

### Explicar lo que ves en pantalla

Con un modelo compatible con imágenes, pídele **«Explícame esta ventana»**. Primero eliges y previsualizas la ventana; solo se adjunta cuando tú lo aceptas y envías el mensaje. Ryan puede ayudarte a entender notas, una interfaz o un mensaje de error.

<img src="docs/images/explicar-pantalla.png" alt="Una ventana de notas adjunta al chat y la explicación de Ryan sobre sus puntos y próximos pasos" width="880">

### Consultas rápidas · Win + Shift + J

Pide algo sin abrir el chat: por ejemplo, **«¿Qué tengo pendiente hoy?»**. Envía con **Enter**, cierra con **Esc** o continúa la conversación en el chat. Si una acción requiere permiso, Ryan te lleva al chat para confirmarla.

<img src="docs/images/barra-rapida.png" alt="Consulta rápida sobre tareas y recordatorios desde la barra flotante de Ryan" width="640">

### Consultar el estado del equipo

En **Hoy** puedes consultar batería, memoria y espacio en disco, retomar la última conversación y lanzar acciones frecuentes con un clic. También reúne tus próximos avisos y lo que está sonando.

<img src="docs/images/hoy-equipo.png" alt="Batería, memoria y disco del equipo, última conversación y accesos para organizar archivos o mirar una ventana" width="880">

**También disponible:** [modos de compañía](#qué-puede-hacer), historial de conversaciones con búsqueda, comandos al escribir `/` y registro de acciones con detalle y deshacer. Puedes personalizar personaje, IA y permisos desde [Configuración](#configuración).

Las acciones delicadas o peligrosas piden permiso antes de continuar. Consulta [Seguridad](#seguridad) para conocer sus límites.

Las capturas se obtienen de los mismos HTML, CSS y JavaScript de la app, con la API nativa sustituida por datos de demostración. Consulta [cómo regenerarlas](docs/screenshots.md).

### Personajes

Trae seis personajes; puedes [añadir los tuyos](#añadir-un-personaje).

<table>
  <tr>
    <td align="center"><img src="assets/peter-panda/sprite_01.png" alt="Peter Panda" height="96"><br>Peter Panda</td>
    <td align="center"><img src="assets/pingu/sprite_01.png" alt="Pingu" height="96"><br>Pingu</td>
    <td align="center"><img src="assets/bandit/sprite_01.png" alt="Bandit" height="96"><br>Bandit</td>
    <td align="center"><img src="assets/mochi/sprite_01.png" alt="Mochi" height="96"><br>Mochi</td>
    <td align="center"><img src="assets/ellie/sprite_01.png" alt="Ellie" height="96"><br>Ellie</td>
    <td align="center"><img src="assets/drako/sprite_01.png" alt="Drako" height="96"><br>Drako</td>
  </tr>
</table>

## Qué puede hacer

| Área | Ejemplos |
| --- | --- |
| **Personaje** | Se anima según lo que hace (reposo, pensando, trabajando, contenta…), pasea por el escritorio, mira hacia el cursor, avisa con la batería baja y sugiere descansos. Su tono cambia con la hora, la batería y cuánto llevas trabajando, y reacciona cuando termina una descarga, conectas una memoria USB o se acerca un recordatorio. |
| **Chat** | Las respuestas se escriben en directo (con Ollama), una paleta de comandos al escribir `/`, y un selector de proveedor y modelo en la cabecera. Puedes **pegar una captura** (Ctrl + V) o pulsar 👁 para **mirar una ventana**: la ves antes de adjuntarla (con un modelo con visión). |
| **Barra rápida** | Un campo pequeño sobre el escritorio (atajo **Win + Shift + J**) para pedir algo sin abrir el chat. La respuesta aparece ahí, y si algo necesita tu permiso se abre el chat. Todo queda también en el historial. Toma los colores del personaje que elijas. |
| **Modos** | **Normal, Trabajo, Descanso y Concentración**: cambian a la vez cómo se comporta la mascota (paseos, comentarios, sonidos) y el tono de las respuestas, y los atajos de *Hoy*. Se aplican por encima de tus ajustes: al volver a Normal todo queda como lo tenías. |
| **Enfoque** | Temporizador de trabajo y descanso en *Hoy*: duración configurable, pausa, reanudación y sesiones completadas. Se guarda en disco y cada bloque se inicia manualmente. |
| **Rutinas** | Secuencias personalizadas y manuales de hasta 8 pasos, con revisión antes de ejecutar, permisos habituales y detención ante errores o cancelaciones. |
| **Recordatorios recurrentes** | Intervalos, diarios, de lunes a viernes y semanales. Conservan la hora local en las repeticiones de calendario y no acumulan avisos perdidos al reabrir. |
| **Hoy** | Una pestaña con lo importante de un vistazo: lo que suena (con controles), tus próximos recordatorios, batería, memoria y espacio en disco, tu última conversación y atajos para pedir cosas con un clic. |
| **Historial** | En la pestaña **Registro** (sección *Conversaciones*), tus conversaciones se guardan en tu equipo. Puedes buscarlas (sin importar mayúsculas ni tildes), releerlas y **continuarlas**: Ryan recupera lo que hablasteis. Se puede apagar y borrar en cualquier momento. |
| **Detalle y Actividad** | Cada mensaje “✔ Moví…” o “✖ …” del chat se **despliega** y enseña qué herramienta se usó, con qué datos, qué devolvió, cuándo, cuánto tardó y si confirmaste tú; con botones para mostrar el resultado en el Explorador, copiar la ruta o abrir la Papelera. La pestaña **Registro** (sección *Lo que hizo Ryan*) guarda ese registro (buscable, con filtros) y permite **deshacer** lo que se puede: mover, copiar, crear, comprimir, recordatorios… (siempre con la confirmación normal). Lo que escribes en otras apps o lees de un archivo no se guarda. |
| **Archivos** | Crear, leer, buscar, mover, renombrar y **borrar enviando a la Papelera de Windows** (recuperable, nunca permanente). Copiar, comprimir y descomprimir `.zip`, y abrir carpetas o documentos. Organizar una carpeta por tipos y deshacerlo. Solo en Escritorio, Documentos y Descargas. |
| **Espacio en disco** | Saber qué ocupa espacio: los archivos más grandes, el tamaño de cada carpeta y los **archivos duplicados**, con cuánto se liberaría. Solo mide; si quieres borrar, te pregunta qué conservar y lo envía a la Papelera. También puede vaciar la Papelera, con confirmación detallada porque no tiene vuelta atrás. |
| **Programas y web** | Abrir las aplicaciones que tú permitas, abrir sitios web, buscar en internet con la búsqueda integrada de Gemini, Claude u OpenAI. |
| **Música y vídeo** | Reproducir una canción en la **app de escritorio de Spotify**, en YouTube Music o en YouTube. Reproductor en el chat con pausa, anterior y siguiente para lo que suene en Windows. |
| **Tareas** | Una lista de pendientes sin hora: «agrega R38838 - ESE a mi lista de tareas», «¿qué tareas tengo?», «marca la R38838 como hecha». Se guardan en disco, se pueden reabrir y las acciones se deshacen desde el registro. Una tarea también se puede marcar como **parcial** (◐: empezada pero sin terminar, con una nota de lo que falta): sigue contando como pendiente, se ve en ámbar en la pestaña Pendientes y Ryan la entiende («marca la R38838 como parcial, falta la firma»). |
| **Archivos soltados** | En cuanto empiezas a arrastrar un archivo (desde el Explorador, el escritorio o el navegador), tu amigo se queda quieto y se despliega sobre él una barra con tres zonas: **Analizar**, **Resumir** y **Convertir**. Suéltalo en la que quieras: las dos primeras abren el chat con la respuesta y **Convertir** abre un formulario con los tipos de conversión disponibles para ese archivo. También puedes soltarlo en el chat o directamente sobre el personaje para ver un menú completo, que además deja **Preguntar** algo sobre el archivo. Lee texto, código, CSV, JSON, Markdown, HTML, Word, Excel, PowerPoint, PDF e imágenes. Los **PDF escaneados** y las **imágenes con texto** se leen con el **OCR de Windows**, que funciona en tu equipo sin enviar nada fuera (hace falta el reconocimiento de texto de tu idioma, que Windows trae con sus paquetes de idioma); con un modelo de IA que no ve imágenes, Ryan le pasa ese texto en lugar de la imagen, y la opción **Texto (OCR)** guarda el texto de una imagen en un `.txt`. Convierte entre imágenes (PNG, JPG, WebP, BMP, GIF, TIFF, ICO, a PDF, reducir peso o tamaño, quitar metadatos), texto, Markdown, HTML y PDF (también desde Word, Excel y PDF; de un Word se llevan también sus imágenes), CSV ↔ JSON, y comprime o extrae ZIP. Lo convertido se guarda en el Escritorio (o en la carpeta que elijas) y nunca pisa un archivo existente. |
| **Sistema** | Información del equipo (batería, memoria…), brillo, portapapeles, recordatorios con aviso sonoro. La pestaña **Pendientes** junta, en dos secciones, tus tareas (con casillas para tacharlas) y tus recordatorios con su cuenta atrás, y permite crearlos y quitarlos a mano. |
| **Memoria** | Recuerda lo que le pidas ("recuerda que me llamo Ana") entre sesiones. Nunca guarda contraseñas, claves ni datos de tarjetas. |
| **Ver la pantalla** | Con un modelo con visión (de momento, en Ollama) puede mirar **una ventana** y explicar lo que muestra, por ejemplo un mensaje de error. |
| **Control de otras apps** *(apagado por defecto)* | Escribir, pulsar teclas y pulsar botones en otras ventanas, con confirmación en cada acción. |

## Seguridad

La IA **no tiene terminal ni ejecuta comandos**: solo puede usar herramientas concretas, y todas pasan por el mismo camino: validación → permisos → confirmación → ejecución.

- **Tres niveles de riesgo.** Las acciones seguras se ejecutan solas; las delicadas piden confirmación; las peligrosas (borrar, escribir en otra app, mirar una ventana…) piden una confirmación detallada que te dice exactamente qué va a pasar.
- **Control de otras aplicaciones, apagado por defecto.** Se activa en *Ajustes > Seguridad*. Nunca actúa sobre terminales, administradores del sistema ni ventanas de contraseñas o pagos, y tiene un límite de 20 acciones por minuto.
- **Solo tus carpetas.** Las herramientas de archivos están limitadas a Escritorio, Documentos y Descargas, y no siguen enlaces que salgan de ellas.
- **Desactiva lo que no quieras.** Cada herramienta se puede apagar en *Ajustes > Seguridad*.
- **Tus claves están a salvo.** Las API keys se guardan en el Administrador de credenciales de Windows, nunca en un archivo del proyecto.
- **Lo que lee la IA son datos, no órdenes.** Los nombres de archivos, páginas web y resultados de herramientas no pueden darle instrucciones.

## Requisitos

- **Windows 10 u 11 de 64 bits.** Solo funciona en Windows.
- **WebView2 Runtime.** El instalador lo descarga si falta (requiere internet). Para el `.exe` sin instalador debes tenerlo instalado; viene con Windows 11 y muchos Windows 10, o puedes [descargarlo de Microsoft](https://developer.microsoft.com/microsoft-edge/webview2/).
- **Una IA:** una API key de [Gemini](https://aistudio.google.com/apikey), [Claude](https://console.anthropic.com/settings/keys) u [OpenAI](https://platform.openai.com/api-keys), o [Ollama](https://ollama.com/download) para usar modelos locales sin clave.

**Solo para compilar desde el código:** [Rust](https://rustup.rs) estable reciente (probado con 1.99), [Build Tools de Visual Studio](https://visualstudio.microsoft.com/es/visual-cpp-build-tools/) con *Desarrollo para el escritorio con C++* y, opcionalmente, Git. Para generar instaladores también necesitas Node.js 22 o posterior. **No necesitas Rust ni Visual Studio para usar las descargas de Releases.**

## Descarga

En [GitHub Releases](https://github.com/andresdvx/ryan/releases/latest), cada versión publicada mediante el nuevo flujo ofrece:

| Archivo | Para qué sirve |
| --- | --- |
| `Ryan-vX.Y.Z-windows-x64-setup.exe` | **Instalador recomendado.** Instala Ryan para tu usuario, sin exigir permisos de administrador, y permite recibir actualizaciones firmadas. |
| `Ryan-vX.Y.Z-windows-x64.exe` | **Ejecutable sin instalador.** Guárdalo donde quieras y ábrelo. Necesita WebView2; se actualiza descargando y reemplazando manualmente el `.exe`, con Ryan cerrado. |
| `latest.json`, `*.sig`, `SHA256SUMS.txt` | Metadatos de actualización, firma y comprobaciones. No son programas para ejecutar. |

Ambas ediciones guardan sus datos en `%APPDATA%\ZenPet`, no junto al ejecutable. El `.exe` sin instalador **no es una edición con datos portables**. Cierra Ryan desde la bandeja antes de cambiar entre ediciones.

Para preparar y publicar estos archivos por primera vez, consulta la [guía de distribución](docs/releases.md). El flujo crea un borrador de Release; no publica nada hasta que lo revises.

Si prefieres compilarlo tú:

```bash
git clone https://github.com/andresdvx/ryan.git
cd ryan
```

## Actualizaciones

La edición instalada y configurada para distribución comprueba las versiones unos **30 segundos después de iniciar** y después cada **6 horas**, mientras Ryan esté abierto. Descarga la nueva versión en segundo plano y **verifica su firma y la versión firmada**. No instala ni reinicia sin tu confirmación.

Cuando esté preparada aparecerá un aviso. Ve a **Ajustes → Sistema → Actualizaciones** y pulsa **Instalar y reiniciar**. Antes debes terminar las acciones o rutinas pendientes, cerrar la barra rápida y los menús de archivos, enviar o retirar los borradores/adjuntos y pausar el temporizador de enfoque. Se conservan tus ajustes, claves, conversaciones, recordatorios, tareas y rutinas.

También puedes pulsar **Buscar actualizaciones** manualmente. Si no hay conexión o una firma no es válida, Ryan sigue funcionando y no instala el archivo. La descarga preparada permanece en memoria durante esa sesión; si sales sin instalarla, se volverá a descargar cuando haya una nueva comprobación.

El `.exe` sin instalador y las compilaciones de desarrollo no ejecutan el instalador automáticamente: ofrecen el enlace a Releases. Los instaladores de prueba generados con `-WithoutUpdater` tampoco se actualizan automáticamente.

> La firma de actualización de Tauri es independiente de la firma de editor de Windows (Authenticode). Sin un certificado de editor, Windows puede mostrar una advertencia de aplicación desconocida. Verifica el origen y los archivos; no hace falta desactivar las protecciones del sistema.

### Un compañero con carácter

- **Un chat con personalidad:** cada amigo aporta su acento de color sobre superficies neutras (campos `accent` y `accent2` en `assets/characters.json`), aparece animado junto a su nombre según lo que está haciendo y pone su carita junto a sus mensajes. Saluda según la hora del día y propone ideas para empezar.
- **Ánimo:** antes de cada respuesta, la IA recibe una pista de estilo según la hora (más suave de madrugada, más animado por la mañana), la batería (más breve si queda poca) y cuánto llevas sin una pausa (te sugiere descansar). Solo cambia el tono, nunca lo que hace ni sus reglas. La duración de tu racha de trabajo solo se usa si dejas activados los comentarios sobre el uso del equipo (*Ajustes > Compañero*).
- **Escucha música contigo:** cuando suena música o un vídeo en cualquier aplicación que use los controles multimedia de Windows (Spotify, Apple Music, el navegador, VLC…), el personaje se pone unos auriculares del color de su acento, cabecea al ritmo, le salen notas musicales y se queda despierto disfrutándola. Al parar la música se los quita. Se puede apagar en *Ajustes > Compañero*.
- **Avisos del equipo** (*Ajustes > Avisos*): te avisa cuando termina una descarga en la carpeta Descargas o conectas una memoria USB. Solo mira los nombres de los archivos, nunca su contenido.
- **Recordatorios:** además del aviso al vencer, te avisa 10 minutos antes (útil para reuniones).

## Configuración

No hay archivos de configuración que editar a mano: todo se hace desde **Ajustes**, al pie de la barra lateral. En la vista compacta, usa el botón de ajustes junto a las pestañas.

### 1. Elige tu IA

En **Ajustes > IA** elige el proveedor (por defecto, Gemini) y, si quieres, un modelo concreto. Si lo dejas vacío usa el predeterminado de ese proveedor.

**Con API key (Gemini, Claude, OpenAI)**

1. Consigue una clave en la página del proveedor (enlaces en [Requisitos](#requisitos)).
2. Pégala en *Ajustes > IA > API key* y pulsa *Guardar*. Se guarda en el Administrador de credenciales de Windows.
3. Alternativa para desarrollo: define la variable de entorno `GEMINI_API_KEY`, `ANTHROPIC_API_KEY` u `OPENAI_API_KEY` antes de ejecutar. Si hay una clave guardada, tiene prioridad sobre la variable.

También puedes escribir `/key TU_CLAVE` en el chat (guarda la clave del proveedor activo) o `/forget` para borrarla.

**Sin API key (modelo local)**

Elige *Ollama (modelo local)*; mira [Modelos locales con Ollama](#modelos-locales-con-ollama).

### 2. Personaliza lo demás

| Pestaña | Qué configuras |
| --- | --- |
| **Compañero** | Nombre del asistente (la IA lo conoce), avatar, si pasea y mira al cursor, comentarios sobre tu uso del equipo y memoria. |
| **IA** | Proveedor, modelo, API key o dirección de Ollama. |
| **Avisos** | Sonidos y volumen, avisos de batería, y avisos de descargas terminadas y memorias USB conectadas. |
| **Sistema** | Atajos de teclado (chat y barra rápida), iniciar con Windows y qué aplicaciones puede abrir la IA, con buscador y botones para activar o desactivar varias a la vez. |
| **Seguridad** | Confirmación en todas las acciones, control de otras aplicaciones y qué herramientas están activas: agrupadas por categoría, con buscador, el nivel de riesgo de cada una y botones para activar o desactivar todo un grupo. |

El atajo para abrir el chat es **Win + Shift + K** (si otro programa lo usa, prueba con **Ctrl + Alt + K**) y el de la barra rápida, **Win + Shift + J**; ambos se cambian en *Ajustes > Sistema*.

## Ejecución

Desde la carpeta del proyecto:

```bash
cargo run -p ryan
```

La primera vez descarga y compila las dependencias, y **puede tardar varios minutos**. Las siguientes son rápidas. Para una versión optimizada:

```bash
cargo run -p ryan --release
```

El ejecutable queda en `target\release\ryan.exe` y puedes abrirlo con doble clic. `cargo run` no crea un instalador ni habilita las actualizaciones de distribución; para ello usa la [guía de releases](docs/releases.md).

Al arrancar aparece tu compañero en una esquina del escritorio y un icono en la bandeja del sistema. Haz clic en él, pulsa el atajo o usa el icono de la bandeja para abrir el chat. Solo se abre una copia a la vez. Para cerrarlo, usa el icono de la bandeja > **Salir**.

## Uso

Abre el chat y escribe con naturalidad. Algunos ejemplos:

- "Reproduce (canción) en Spotify."
- "Busca en YouTube un vídeo de recetas de pasta y reprodúcelo."
- "Crea una carpeta llamada Fotos en el escritorio."
- "Organiza mi carpeta de Descargas." / "Deshaz la última organización."
- "Borra la carpeta Pruebas del escritorio." *(te pedirá confirmación y la enviará a la Papelera)*
- "¿Qué ocupa más espacio en mis Descargas?" / "Busca archivos duplicados en el escritorio."
- "Comprime la carpeta Proyecto en un zip." / "Descomprime el zip de Descargas."
- "Haz una copia del informe." / "Abre la carpeta Descargas."
- "Recuérdame estirar las piernas en 30 minutos."
- "¿Qué noticias hay hoy sobre…?"
- "Recuerda que mi comida favorita es la pizza."
- "Mira esta ventana y dime qué error muestra." *(con un modelo con visión)*

Comandos del chat:

| Comando | Qué hace |
| --- | --- |
| `/new` | Empieza una conversación nueva. |
| `/modelo` | Abre el selector de proveedor y modelo de la cabecera. |
| `/tools` | Lista las herramientas disponibles. |
| `/key TU_CLAVE` | Guarda la API key del proveedor activo. |
| `/forget` | Borra la API key guardada del proveedor activo. |

**Música:** para Spotify necesitas la **aplicación de escritorio** con la sesión iniciada (no sirve Spotify Web). YouTube y YouTube Music se abren en tu navegador predeterminado.

## Modelos locales con Ollama

Con [Ollama](https://ollama.com/download) la IA corre en tu equipo: sin API key, sin coste y sin que tus mensajes salgan de él.

1. Instala Ollama y descarga un modelo:

   ```bash
   ollama pull qwen3:8b
   ```

2. En *Ajustes > IA* elige **Ollama (modelo local)**.
3. Pulsa **Probar y buscar modelos**: comprueba la conexión y te sugiere los que tienes descargados. Escribe el nombre en *Modelo* y guarda. La dirección por defecto es `http://localhost:11434`.

Qué modelo elegir (Ryan necesita que **admita herramientas**):

| Modelo | Para qué | Tamaño aprox. |
| --- | --- | --- |
| `qwen3:8b` | Uso diario. Es el predeterminado y cabe en una GPU de 8 GB. | 5 GB |
| `qwen3:4b` | Equipos más modestos. Algo menos fiable con herramientas. | 2,5 GB |
| `qwen3.5:9b` | **Tiene visión**: permite que mire una ventana con `look_at_screen`. | 6,6 GB |
| `llama3.1:8b` | Alternativa con buen soporte de herramientas. | 5 GB |

Limitaciones con Ollama:

- No tiene búsqueda web integrada, así que la herramienta de búsqueda no funciona con él.
- Los modelos pequeños se equivocan más al elegir herramientas que Gemini, Claude u OpenAI.
- `deepseek-r1` en su versión base no admite herramientas, así que Ollama lo rechaza.
- La primera respuesta tarda más porque el modelo se carga en memoria.
- Los modelos con razonamiento (Qwen3, Qwen3.5…) piensan en silencio antes de escribir, y eso puede tardar decenas de segundos. Por eso está **desactivado por defecto**: con `qwen3.5:9b` el primer texto aparece en unos 2 s en lugar de unos 30 s. Puedes activarlo en *Ajustes > IA* o en el selector de modelo de la cabecera si prefieres respuestas más meditadas.

## Dónde se guardan tus datos

| Dato | Dónde |
| --- | --- |
| Ajustes (atajo, avatar, modelo elegido…) | `%APPDATA%\ZenPet\settings.json` |
| Memoria, recordatorios, tareas y registro para deshacer | `%APPDATA%\ZenPet\` |
| Temporizador de enfoque y sesiones acumuladas | `%APPDATA%\ZenPet\focus.json` |
| Rutinas personalizadas | `%APPDATA%\ZenPet\routines.json` |
| Historial de conversaciones (un archivo por conversación) | `%APPDATA%\ZenPet\conversations\` |
| Registro de actividad (últimas 500 acciones) | `%APPDATA%\ZenPet\activity.json` |
| API keys | Administrador de credenciales de Windows (`zen-pet`) |

El historial guarda solo lo que se ve en el chat (tus mensajes y las respuestas), nunca imágenes ni claves: un mensaje que parece contener una contraseña o una clave no se guarda. Se puede apagar y borrar desde la pestaña *Registro*, se limita a las 200 conversaciones más recientes y no sale de tu equipo.

Lo que escribes en el chat se envía al proveedor de IA que hayas elegido (con Ollama no sale de tu equipo). Las imágenes que pegas o adjuntas con 👁 solo se envían con el mensaje que las acompaña, se comprueban antes (solo PNG o JPEG reales, hasta 3 por mensaje) y no se guardan en el historial. Una captura de ventana que pide la IA solo se envía cuando confirmas cada vez, no se guarda en disco y solo se conserva la más reciente durante la conversación.

Un archivo que sueltas sobre Ryan solo se lee: soltarlo es permiso para ese archivo concreto, nunca se modifica ni se mueve. **Analizar, resumir y preguntar** envían su contenido (hasta unos 40.000 caracteres, o la imagen reducida) al proveedor de IA elegido, y el menú lo dice antes; con Ollama se queda en tu equipo. El contenido va marcado como información, no como instrucciones, para que un documento no pueda darle órdenes al asistente, y en el historial solo se guarda una línea corta, no el archivo. **Convertir** funciona sin conexión y sin enviar nada: escribe en la carpeta de salida con un nombre libre (`informe (2).pdf`) y no sigue enlaces simbólicos al comprimir ni acepta zips con rutas que salgan de la carpeta.

## Personalizar

### Añadir un personaje

1. Crea una carpeta en `assets/` con los fotogramas del personaje (PNG numerados).
2. Añádelo a `assets/characters.json`:

   ```json
   {
     "id": "mipersonaje",
     "name": "Mi personaje",
     "folder": "mipersonaje",
     "pattern": "sprite_{nn}.png",
     "frames": 8,
     "preview_frame": 1,
     "speed": 1.0
   }
   ```

   `{n}` es el número sin ceros (1, 2…) y `{nn}` con dos cifras (01, 02…). Se compila de nuevo y aparece en *Ajustes > Compañero > Avatar*. Para que se ponga auriculares cuando suena música, añade `"headphones": { "x": 50, "y": 34, "width": 60 }` (centro y ancho de los auriculares, en % del sprite) y genera su imagen con `python tools/headphones.py`, que usa el color `accent` del personaje y escribe `assets/headphones/<id>.png`. Un estado `"listening"` opcional le da la expresión con la que disfruta la música. El archivo explica además cómo darle una animación propia a cada estado: con otra carpeta de frames o, si el personaje ya tiene las poses que hacen falta, con una lista de frames propios. Pingu lo hace así:

   ```json
   "states": { "sleeping": { "sequence": [3, 10, 11, 10] }, "thinking": { "sequence": [1, 5, 6, 1, 8, 12] } }
   ```

   Si quieres que camine, duerma o salte con frames **dibujados de verdad** (no solo reutilizando los que ya tiene), genera una hoja de sprites por estado y súbela con `python tools/import_sprites.py <personaje> <estado> hoja.png --cols N`: corta los frames, quita el fondo, los alinea y declara el estado. La guía, con el prompt para la IA y los frames que conviene pedir por estado, está en [docs/animaciones.md](docs/animaciones.md).

### Añadir una herramienta

Cada herramienta implementa el trait `Tool` de `zen-core` (nombre, esquema de parámetros, nivel de riesgo, validación, vista previa y ejecución) y se registra en `crates/zen-desktop/src/lib.rs`. El resto, incluidos los permisos y la confirmación, lo gestiona el sistema.

## Estructura del proyecto

```text
assets/            Sprites y manifiesto de personajes (assets/characters.json)
crates/
  zen-core/        Núcleo: eventos, herramientas, permisos, ejecutor y bucle del asistente
  zen-character/   Máquina de estados y comportamiento del compañero
  zen-desktop/     Herramientas de Windows: archivos, apps, música, ventanas, sistema…
  zen-ai/          Proveedores de IA: Gemini, Claude, OpenAI y Ollama
src-tauri/         Aplicación Tauri 2: ventanas, ajustes, bandeja, atajo y comandos
ui/                Interfaz (HTML, CSS y JavaScript sin dependencias)
docs/images/       Capturas de este README
docs/screenshots.md Cómo regenerar las capturas con datos ficticios
tools/             Utilidades de sprites y generación de capturas
plan.md            Especificación original del proyecto
```

`ui/assets/` se genera sola al compilar a partir de `assets/`; no hay que tocarla ni subirla.

## Desarrollo

```bash
cargo test --workspace
```

Algunas pruebas necesitan el sistema real (Spotify, la Papelera, Ollama, una ventana abierta) y están marcadas como ignoradas. Se ejecutan a propósito, por ejemplo:

```bash
cargo test -p zen-desktop -- --ignored --nocapture papelera_real
cargo test -p zen-ai -- --ignored --nocapture ollama_real
```

## Problemas frecuentes

**`Access is denied` al compilar.** Ryan sigue abierto y Windows no deja reemplazar el programa. Ciérralo desde el icono de la bandeja y vuelve a compilar.

**"Para hablar conmigo necesito tu API key".** Falta la clave del proveedor elegido: guárdala en *Ajustes > IA*, o cambia a Ollama.

**"Ollama no responde".** Comprueba que Ollama esté abierto y que la dirección de *Ajustes > IA* sea correcta (por defecto, `http://localhost:11434`).

**El modelo no puede ver imágenes.** Para `look_at_screen` usa un modelo con visión, como `qwen3.5:9b`.

**El atajo no abre el chat.** Otro programa lo está usando. Cámbialo en *Ajustes > Sistema* o usa el icono de la bandeja.

**No reproduce en Spotify.** Necesita la aplicación de escritorio abierta con la sesión iniciada. Si Spotify cambia su interfaz, la herramienta puede necesitar un ajuste.

**El navegador no abre la pestaña.** YouTube y YouTube Music se abren con el navegador predeterminado de Windows.

## Licencia

Pendiente de elegir. Añade un archivo `LICENSE` antes de aceptar contribuciones o de compartir el proyecto.
