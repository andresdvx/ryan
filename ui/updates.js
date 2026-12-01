// La UI no elige endpoints, claves ni ejecutables: toda la descarga/verificación vive en Rust.
(() => {
  const { invoke } = window.__TAURI__.core;
  const $ = id => document.getElementById(id);
  let state = null;
  let operation = false;
  function message(text, error = false) {
    $("update-message").textContent = text;
    $("update-message").className = `message ${error ? "error" : "ok"}`;
  }
  function render(value) {
    const previousError = state?.error;
    state = value;
    const phase = value.phase;
    const running = ["checking", "downloading", "installing"].includes(phase);
    $("update-current").textContent = `Versión ${value.current_version} · ${value.distribution === "installed" ? "Instalador" : value.distribution === "standalone" ? "Sin instalador" : "Desarrollo"}`;
    $("update-policy").textContent = value.message;
    const status = {
      disabled: "Las actualizaciones integradas no están activas en esta edición.",
      idle: "La búsqueda automática está activada.",
      checking: "Buscando una nueva versión…",
      downloading: `Descargando Ryan ${value.version}…`,
      ready: `Ryan ${value.version} está descargado y su firma ha sido verificada.`,
      up_to_date: "Tienes la última versión publicada.",
      installing: "Preparando el instalador. Ryan se cerrará y reiniciará…",
      error: "No pude completar la búsqueda o la descarga. Puedes volver a intentarlo.",
    };
    $("update-status").textContent = status[phase] || "";
    $("update-check").disabled = !value.enabled || running || operation;
    $("update-install").hidden = phase !== "ready";
    $("update-install").disabled = operation;
    $("update-restart-hint").hidden = phase !== "ready";
    $("update-progress").hidden = phase !== "downloading";
    if (value.total > 0) $("update-progress").value = Math.min(100, 100 * value.downloaded / value.total);
    else $("update-progress").removeAttribute("value");
    $("update-notes-wrap").hidden = !value.notes;
    $("update-notes").textContent = value.notes || "";
    $("update-banner").hidden = phase !== "ready";
    $("update-banner-text").textContent = phase === "ready" ? `Ryan ${value.version} listo para actualizar` : "";
    if (value.error) message(value.error, true);
    else if (previousError) message("");
  }
  async function refresh() {
    try { render(await invoke("get_update_status")); }
    catch { $("update-status").textContent = "No pude consultar las actualizaciones. Reabre Ajustes para reintentar."; }
  }
  $("update-check").addEventListener("click", async () => {
    if (operation) return;
    operation = true;
    if (state) render(state);
    message("");
    try { render(await invoke("check_updates")); }
    catch (error) { message(String(error), true); }
    finally { operation = false; await refresh(); }
  });
  $("update-install").addEventListener("click", async () => {
    if (operation || state?.phase !== "ready") return;
    if ($("input").value.trim() || (typeof pendingImages !== "undefined" && pendingImages.length)) {
      return message("Envía o retira el borrador y sus adjuntos antes de reiniciar.", true);
    }
    operation = true;
    render(state);
    message("");
    try { await invoke("install_update", { version: state.version }); }
    catch (error) { message(String(error), true); }
    finally { operation = false; await refresh(); }
  });
  $("update-releases").addEventListener("click", () => {
    invoke("open_link", { url: "https://github.com/andresdvx/ryan/releases/latest" }).catch(error => message(String(error), true));
  });
  $("update-review").addEventListener("click", () => {
    showTab("settings");
    showPanel("system");
    $("updates-heading").scrollIntoView({ block: "start" });
    $("updates-heading").focus({ preventScroll: true });
  });
  $("settings-btn").addEventListener("click", refresh);
  window.__TAURI__.event.listen("update-status", event => render(event.payload));
  refresh();
})();
