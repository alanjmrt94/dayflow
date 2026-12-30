# Scripts DayFlow

| Script | Qué hace |
|--------|----------|
| `build-linux.sh` | Frontend + binario Linux → `dist/dayflow` |
| `build-appimage.sh` | AppImage x86_64 → `dist/DayFlow-*-x86_64.AppImage` (+ `.zsync` si hay `zsyncmake`) |
| `build-windows.sh` | Cross-compile Windows amd64 y 386 + NSIS → `dist/dayflow-{amd64,386}*.exe` |
| `build-macos.sh` | Solo en macOS: `.app` / `.dmg` (`MACOS_ARCHS=amd64\|arm64\|universal`) |
| `sign-windows.sh` | Authenticode con el PFX lab compartido (`EMZ Apps`); falla si no hay certificado o herramienta |
| `ppa-release-series.sh` | Fuente + firma por serie (`jammy` `noble` `resolute` `stonking`); `UPLOAD=1` solo con pedido |
| `generate-icon.py` | Regenera `build/appicon.png`, bandeja PNG/ICO e `icon.ico` (rutas relativas a la raíz del repo) |

La imagen artística del README es `assets/dayflow.png`; no la genera este script.

Bandeja: `internal/trayicon/trayicon.png` en Linux/macOS y `internal/trayicon/trayicon.ico` en Windows. `systray.SetIcon` en Windows exige `.ico`.

Empaquetado `.deb` / PPA: [`.cursor/docs/packaging.md`](../.cursor/docs/packaging.md). Recetas Flatpak / Snap / AppImageHub / MSIX: [`packaging/README.md`](../packaging/README.md). Destino PPA: `ppa:alanjmrt94/ubuntu-tools`. DayFlow es multi-OS y queda fuera del repo paraguas ubuntu-tools.

Windows x86: `WINDOWS_ARCHS=386 ./scripts/build-windows.sh`. El instalador omite WebView2 si ya está; `/SkipWebView2` evita el bootstrapper (útil en Wine). Tras el build local, `sign-windows.sh` firma siempre; hace falta `_shared-keys/authenticode/windows-codesign.env` y `osslsigncode`. En CI, `DAYFLOW_WINDOWS_SIGN=0` omite la firma si no hay secretos Authenticode.

**Publicación remota** (`git push`, `dput`, GitHub Release): solo con pedido explícito.
