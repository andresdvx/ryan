//! Actualizaciones firmadas: solo el ejecutable del instalador puede instalarlas.
//! La búsqueda/descarga son automáticas; instalar y reiniciar requiere una acción explícita del usuario.
use std::sync::{atomic::{AtomicBool, Ordering}, Arc, Mutex};
use std::time::{Duration, Instant};
use serde_json::{json, Value};
use tauri::{AppHandle, Emitter, Manager};
use tauri_plugin_updater::{Update, UpdaterExt};
use zen_core::assistant::Assistant;

const RELEASES: &str = "https://github.com/andresdvx/ryan/releases/latest";
const PUBLIC_KEY: &str = match option_env!("RYAN_UPDATER_PUBLIC_KEY") { Some(key) => key, None => "" };
const DISTRIBUTION: &str = match option_env!("RYAN_DISTRIBUTION") { Some(mode) => mode, None => "development" };
const CHECK_INTERVAL: Duration = Duration::from_secs(6 * 60 * 60);

struct Candidate { update: Update, bytes: Vec<u8> }
pub struct Updates {
    view: Mutex<Value>,
    staged: Mutex<Option<Candidate>>,
    busy: AtomicBool,
}
impl Updates {
    pub fn new(version: &str) -> Self {
        let enabled = enabled(DISTRIBUTION, PUBLIC_KEY);
        let message = if enabled {
            "Busca y descarga automáticamente al iniciar y cada 6 horas. Tú confirmas la instalación y el reinicio."
        } else if DISTRIBUTION == "standalone" {
            "Esta es la edición sin instalador. Descarga el nuevo .exe desde Releases y reemplaza el anterior con Ryan cerrado."
        } else {
            "Las actualizaciones automáticas solo están disponibles en instaladores publicados con una clave de firma configurada."
        };
        Self {
            view: Mutex::new(json!({
                "current_version": version, "distribution": DISTRIBUTION, "enabled": enabled,
                "phase": if enabled { "idle" } else { "disabled" }, "message": message,
                "version": null, "notes": null, "downloaded": 0, "total": null,
                "error": null, "releases_url": RELEASES,
            })),
            staged: Mutex::new(None),
            busy: AtomicBool::new(false),
        }
    }
}
fn enabled(distribution: &str, key: &str) -> bool { distribution == "installed" && !key.trim().is_empty() }
fn snapshot(app: &AppHandle) -> Value {
    app.try_state::<Updates>().map(|state| state.view.lock().expect("actualizaciones envenenadas").clone())
        .unwrap_or_else(|| Updates::new(&app.package_info().version.to_string()).view.into_inner().expect("actualizaciones envenenadas"))
}
fn change(app: &AppHandle, change: impl FnOnce(&mut Value)) {
    let Some(state) = app.try_state::<Updates>() else { return };
    let view = {
        let mut view = state.view.lock().expect("actualizaciones envenenadas");
        change(&mut view);
        view.clone()
    };
    let _ = app.emit("update-status", view);
}
struct BusyGuard<'a>(&'a AtomicBool);
impl Drop for BusyGuard<'_> { fn drop(&mut self) { self.0.store(false, Ordering::SeqCst); } }

#[tauri::command]
pub fn get_update_status(app: AppHandle) -> Value { snapshot(&app) }

#[tauri::command]
pub async fn check_updates(app: AppHandle) -> Result<Value, String> {
    if !enabled(DISTRIBUTION, PUBLIC_KEY) { return Ok(snapshot(&app)); }
    let state = app.try_state::<Updates>().ok_or("Ryan está iniciando; vuelve a intentarlo en unos segundos.")?;
    if state.busy.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).is_err() {
        return Err("Ya hay una operación de actualización en curso.".into());
    }
    let _guard = BusyGuard(&state.busy);
    change(&app, |v| { v["phase"] = json!("checking"); v["error"] = Value::Null; });
    let result = check_and_download(&app).await;
    if let Err(error) = &result {
        // Si ya había una descarga verificada, no la pierde por un fallo de red posterior.
        let staged = state.staged.lock().expect("actualizaciones envenenadas");
        change(&app, |v| {
            v["phase"] = json!(if staged.is_some() { "ready" } else { "error" });
            if let Some(candidate) = staged.as_ref() {
                v["version"] = json!(candidate.update.version);
                v["notes"] = json!(candidate.update.body.as_deref().unwrap_or("").chars().take(12000).collect::<String>());
                v["downloaded"] = json!(candidate.bytes.len()); v["total"] = json!(candidate.bytes.len());
            }
            v["error"] = json!(error);
        });
    }
    result.map(|_| snapshot(&app))
}
async fn check_and_download(app: &AppHandle) -> Result<(), String> {
    let updater = app.updater_builder().pubkey(PUBLIC_KEY).timeout(Duration::from_secs(30)).build().map_err(|e| e.to_string())?;
    let Some(mut update) = updater.check().await.map_err(|e| format!("No pude comprobar las versiones: {e}"))? else {
        *app.state::<Updates>().staged.lock().expect("actualizaciones envenenadas") = None;
        change(app, |v| { v["phase"] = json!("up_to_date"); v["version"] = Value::Null; v["notes"] = Value::Null; });
        return Ok(());
    };
    // No admite manifiestos que redirijan a un servidor ajeno o a un ejecutable sin instalador.
    if !trusted_url(update.download_url.as_str()) {
        return Err("La actualización no apunta a un instalador HTTPS del repositorio oficial.".into());
    }
    {
        let state = app.state::<Updates>();
        let staged = state.staged.lock().expect("actualizaciones envenenadas");
        if staged.as_ref().is_some_and(|candidate| candidate.update.version == update.version) {
            change(app, |v| { v["phase"] = json!("ready"); });
            return Ok(());
        }
    }
    change(app, |v| {
        v["phase"] = json!("downloading");
        v["version"] = json!(update.version);
        v["notes"] = json!(update.body.as_deref().unwrap_or("").chars().take(12000).collect::<String>());
        v["downloaded"] = json!(0); v["total"] = Value::Null;
    });
    // Un instalador grande o una conexión lenta necesitan más tiempo que la consulta del manifiesto.
    update.timeout = Some(Duration::from_secs(15 * 60));
    let mut received = 0_u64;
    let mut last = Instant::now() - Duration::from_secs(1);
    let bytes = update.download(|chunk, total| {
        received = received.saturating_add(chunk as u64);
        if last.elapsed() >= Duration::from_millis(200) {
            change(app, |v| { v["downloaded"] = json!(received); v["total"] = json!(total); });
            last = Instant::now();
        }
    }, || {}).await.map_err(|e| format!("No pude descargar o verificar la firma de la actualización: {e}"))?;
    let size = bytes.len();
    *app.state::<Updates>().staged.lock().expect("actualizaciones envenenadas") = Some(Candidate { update, bytes });
    change(app, |v| {
        v["phase"] = json!("ready"); v["error"] = Value::Null;
        v["downloaded"] = json!(size); v["total"] = json!(size);
    });
    Ok(())
}
fn trusted_url(raw: &str) -> bool {
    // Se valida como URL para evitar dominios con prefijos engañosos y credenciales.
    let Ok(url) = tauri::Url::parse(raw) else { return false };
    url.scheme() == "https" && url.host_str() == Some("github.com") && url.username().is_empty()
        && url.password().is_none() && url.port().is_none() && url.query().is_none() && url.fragment().is_none()
        && url.path().starts_with("/andresdvx/ryan/releases/download/v") && url.path().ends_with("-setup.exe")
}

#[tauri::command]
pub fn install_update(app: AppHandle, window: tauri::WebviewWindow, version: String) -> Result<(), String> {
    if window.label() != "chat" { return Err("Confirma la actualización desde Ajustes en el chat.".into()); }
    if !enabled(DISTRIBUTION, PUBLIC_KEY) { return Err("Esta edición no admite instalación automática.".into()); }
    let assistant = app.try_state::<Arc<Assistant>>().ok_or("Espera a que termine de iniciar Ryan.")?;
    let _idle = assistant.try_idle_guard().ok_or("Espera a que termine la respuesta o la rutina antes de actualizar.")?;
    if !app.state::<crate::ConfirmationWaiters>().senders.lock().expect("esperas envenenado").is_empty()
        || app.state::<crate::productivity::RoutineRun>().is_active()
        || app.state::<crate::filedrop::DropState>().is_busy()
    {
        return Err("Espera a que termine la respuesta, la rutina o la conversión y resuelve las confirmaciones pendientes.".into());
    }
    for label in ["quick", "filemenu", "dropbar"] {
        if app.get_webview_window(label).is_some_and(|w| w.is_visible().unwrap_or(true)) {
            return Err("Cierra la barra rápida o el menú de archivos antes de instalar.".into());
        }
    }
    let focus = app.state::<zen_desktop::productivity::FocusTimer>().snapshot(zen_desktop::unix_now());
    if focus.status == zen_desktop::productivity::TimerStatus::Running {
        return Err("Pausa o finaliza el temporizador de enfoque antes de reiniciar.".into());
    }
    let state = app.state::<Updates>();
    if state.busy.compare_exchange(false, true, Ordering::SeqCst, Ordering::SeqCst).is_err() { return Err("Ya hay una actualización en curso.".into()); }
    let _guard = BusyGuard(&state.busy);
    let candidate = state.staged.lock().expect("actualizaciones envenenadas").take().ok_or("Primero descarga una actualización.")?;
    if candidate.update.version != version {
        *state.staged.lock().expect("actualizaciones envenenadas") = Some(candidate);
        return Err("La versión preparada cambió. Revisa de nuevo la actualización.".into());
    }
    change(&app, |v| { v["phase"] = json!("installing"); v["error"] = Value::Null; });
    // install verifica otra vez los bytes y en Windows lanza NSIS, cierra Ryan y lo reinicia al terminar.
    match candidate.update.install(&candidate.bytes) {
        Ok(()) => Ok(()),
        Err(error) => {
            *state.staged.lock().expect("actualizaciones envenenadas") = Some(candidate);
            let error = format!("No pude iniciar la instalación: {error}");
            change(&app, |v| { v["phase"] = json!("ready"); v["error"] = json!(error); });
            Err(error)
        }
    }
}
pub fn spawn(app: AppHandle) {
    if !enabled(DISTRIBUTION, PUBLIC_KEY) { return; }
    std::thread::spawn(move || {
        std::thread::sleep(Duration::from_secs(30));
        loop {
            let _ = tauri::async_runtime::block_on(check_updates(app.clone()));
            std::thread::sleep(CHECK_INTERVAL);
        }
    });
}
#[cfg(test)]
mod tests {
    use super::*;
    #[test]
    fn solo_la_edicion_instalada_y_configurada_se_actualiza() {
        assert!(enabled("installed", "clave"));
        for (mode, key) in [("standalone", "clave"), ("development", "clave"), ("installed", ""), ("installed", " ")] { assert!(!enabled(mode, key)); }
    }
    #[test]
    fn rechaza_origenes_y_artifactos_ajenos() {
        assert!(trusted_url("https://github.com/andresdvx/ryan/releases/download/v0.2.0/Ryan-v0.2.0-windows-x64-setup.exe"));
        for bad in [
            "http://github.com/andresdvx/ryan/releases/download/v0.2.0/a-setup.exe",
            "https://github.com.evil.test/andresdvx/ryan/releases/download/v0.2.0/a-setup.exe",
            "https://github.com/otro/ryan/releases/download/v0.2.0/a-setup.exe",
            "https://github.com/andresdvx/ryan/releases/download/v0.2.0/Ryan.exe",
            "https://user@github.com/andresdvx/ryan/releases/download/v0.2.0/a-setup.exe",
        ] { assert!(!trusted_url(bad), "{bad}"); }
    }
}
