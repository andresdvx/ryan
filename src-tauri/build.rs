use std::fs;
use std::io;
use std::path::Path;

/// Copia `assets/` (fuente de verdad de los sprites) a `ui/assets/`, que es lo que Tauri empaqueta.
/// Solo reescribe lo que cambió, para no provocar recompilaciones innecesarias.
fn mirror(src: &Path, dst: &Path) -> io::Result<()> {
    fs::create_dir_all(dst)?;
    for entry in fs::read_dir(src)? {
        let entry = entry?;
        let target = dst.join(entry.file_name());
        if entry.file_type()?.is_dir() {
            mirror(&entry.path(), &target)?;
        } else {
            let unchanged = fs::read(&target).ok() == fs::read(entry.path()).ok();
            if !unchanged {
                fs::copy(entry.path(), &target)?;
            }
        }
    }
    Ok(())
}

fn main() {
    println!("cargo:rerun-if-env-changed=RYAN_DISTRIBUTION");
    println!("cargo:rerun-if-env-changed=RYAN_UPDATER_PUBLIC_KEY");
    // El recurso de Windows también pertenece al .exe instalado y al standalone,
    // no solo al setup. Invalidar la caché de Cargo si cambia la marca.
    println!("cargo:rerun-if-changed=icons/icon.ico");
    if let Ok(mode) = std::env::var("RYAN_DISTRIBUTION") {
        assert!(matches!(mode.as_str(), "installed" | "standalone"), "RYAN_DISTRIBUTION debe ser installed o standalone");
    }
    println!("cargo:rerun-if-changed=../assets");
    let assets = Path::new("../assets");
    if assets.is_dir() {
        mirror(assets, Path::new("../ui/assets")).expect("no se pudieron copiar los assets a ui/assets");
    }
    let windows = tauri_build::WindowsAttributes::new().window_icon_path("icons/icon.ico");
    tauri_build::try_build(tauri_build::Attributes::new().windows_attributes(windows))
        .expect("no se pudieron generar los recursos de Ryan");
}
