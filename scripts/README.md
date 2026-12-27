# Scripts DayFlow

| Script | Qué hace |
|--------|----------|
| `build-linux.sh` | Frontend + binario Linux → `dist/dayflow` |
| `build-windows.sh` | Cross-compile Windows + NSIS → `dist/*.exe` |
| `generate-icon.py` | Regenera `build/appicon.png`, bandeja e `icon.ico` (rutas relativas a la raíz del repo) |

La imagen artística del README es `assets/dayflow.png`; no la genera este script.

Empaquetado `.deb` / PPA: ver [`.cursor/docs/packaging.md`](../.cursor/docs/packaging.md) y targets `make deb` / `sign` / `upload`. El destino del PPA sigue por definir. DayFlow es multi-OS y queda fuera del repo paraguas ubuntu-tools.

**Publicación remota** (`git push`, `dput`, GitHub Release): solo con pedido explícito.
