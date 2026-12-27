# Entrypoint

Wails requiere `main.go` en la raíz del repo (embed de `frontend/dist`).

Usá: `make run` o `wails dev` desde la raíz.

En Linux, `main` llama `display.Configure()` antes del webview: XWayland en Wayland, filtro de avisos DRM y workarounds `DAYFLOW_*`. Detalle: [`.cursor/docs/display.md`](../.cursor/docs/display.md).
