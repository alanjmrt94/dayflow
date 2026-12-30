# Recetas de empaquetado (sin publicar)

Estas recetas quedan en el repo para armar artefactos locales. **No** subir a Flathub, Snap Store, AppImageHub ni Microsoft Store salvo pedido explícito.

| Receta | Archivo | Cómo probar en local |
|--------|---------|----------------------|
| Flatpak / Flathub | [`flatpak/io.github.alanjmrt94.dayflow.yml`](flatpak/io.github.alanjmrt94.dayflow.yml) | `flatpak-builder --force-clean build-flatpak packaging/flatpak/io.github.alanjmrt94.dayflow.yml` |
| Snap | [`snap/snapcraft.yaml`](snap/snapcraft.yaml) | `snapcraft` desde la raíz (el yaml vive en `packaging/snap/`; copiar o usar `--project`) |
| AppImageHub | [`appimage/io.github.alanjmrt94.dayflow.appdata.xml`](appimage/io.github.alanjmrt94.dayflow.appdata.xml) | `./scripts/build-appimage.sh` |
| Microsoft Store (MSIX) | [`msix/AppxManifest.xml`](msix/AppxManifest.xml) | `makeappx pack` sobre un layout con `dayflow.exe` firmado |

Datos de la app: `~/.config/dayflow/` (en Linux también respeta `XDG_CONFIG_HOME`). Perfiles en `profiles/<id>/`.

Identidad AppStream: `io.github.alanjmrt94.dayflow`. El `.desktop` canónico está en [`desktop/dayflow.desktop`](desktop/dayflow.desktop).
