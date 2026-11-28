# Scripts DayFlow

| Script | Qué hace |
|--------|----------|
| `build-linux.sh` | Frontend + binario Linux → `dist/dayflow` |
| `build-windows.sh` | Cross-compile Windows + NSIS → `dist/*.exe` |

Empaquetado `.deb` / PPA: ver [`.cursor/docs/packaging.md`](../.cursor/docs/packaging.md) y targets `make deb` / `sign` / `upload`.

**Publicación remota** (`git push`, `dput`, GitHub Release): solo con pedido explícito.
