# Changelog

Formato Keep a Changelog + SemVer `vMAJOR.MINOR.PATCH` (tags `v1.x.y`).

Desde **v1.0.0**:
- Feature nueva → `MINOR + 1` y `PATCH = 0`
- Bug, corrección o mejora → `PATCH + 1`
- Tras publicar, los patch siguen sumando; una feature posterior sube MINOR y reinicia PATCH
- MAJOR solo a pedido o tras un refactor / rediseño grande

Cálculo desde `v1.0.0`: feature de edición → patch undo/import/tooltips/icono → feature de guía y ayudas (`v1.2.0`) → corrección de la lengua del icono (`v1.2.1`) → instalador Windows con alcance e idiomas (`1.2.2`) → AppImage, Windows x86 y scripts macOS (`1.3.0`) → atajos, accesibilidad y rendimiento (`1.3.1`) → firma Windows obligatoria al generar (`1.3.2`) → audit npm y allowScripts = **1.3.3**.

## [1.3.3] — 2026-12-27

Sin publicar. El frontend queda sin avisos de `npm audit` ni de install-scripts. El CI adjunta binarios de Ubuntu y Windows al GitHub Release.

### Añadido

- CI: en tag `v*` el GitHub Release adjunta el binario Linux amd64, el `.deb`, el AppImage y los `.exe` / instaladores Windows amd64 y x86.
- Firma Authenticode en CI si existen los secretos `AUTHENTICODE_PFX_BASE64` y `AUTHENTICODE_PFX_PASSWORD`. Sin esos secretos, el CI genera Windows sin firma; el build local sigue exigiendo el certificado lab.

### Seguridad

- Vite 7.3.8 (dev server) y `semver` 6.3.2, con overrides en `frontend/package.json`.
- `allowScripts` aprueba el postinstall de `esbuild@0.28.2` (binario de plataforma).

## [1.3.2] — 2026-12-27

Sin publicar. `./scripts/build-windows.sh` firma siempre los `.exe` e instaladores; si falta el certificado o `osslsigncode`, el build falla.

### Seguridad

- Firma Authenticode de laboratorio (`EMZ Apps`) obligatoria al generar Windows. Sigue sin ser una CA pública: SmartScreen en PCs ajenas puede avisar hasta SignPath.

## [1.3.1] — 2026-12-27

Sin publicar. Atajos de teclado, accesibilidad básica, pizarra más liviana al tipear y trazar, e icono de bandeja en Windows.

### Añadido

- Atajos: Ctrl+1/2 vista, Ctrl+←/→ semana o mes, Ctrl+, panel, Ctrl+I importar, Ctrl+S guardar, F1 guía, Escape cierra guía/panel/fibrón.
- CI: regenera y compara bindings Wails (`./scripts/check-bindings.sh`).

### Mejorado

- El panel se muestra al usar Tab o al enfocar un control; anillo de foco visible.
- Arranque: carga primero la vista visible y después la otra.
- Tipeo: no re-clona los siete días si el renglón no creció; wrap más barato si el input no desborda.
- Fibrón: capa de trazos ya hechos; el trazo activo se redibuja en `requestAnimationFrame`.
- Import CSV: solo mira el primer bloque para detectar `,` o `;`; tope de 8 MiB.
- Tamaño: `frontend/dist` 344 KiB (sin sourcemaps); binario Linux sigue en 15 MiB.

### Corregido

- Bandeja en Windows: el icono va en `.ico`. `systray` no carga PNG con `LoadImage(IMAGE_ICON)` y el aviso era `unable to set icon`.

### Seguridad

- Firma Authenticode de laboratorio (`EMZ Apps`) de los `.exe` e instaladores Windows, hasta SignPath. No es una CA pública: SmartScreen en PCs ajenas puede seguir avisando.

## [1.3.0] — 2026-12-27

Sin publicar. AppImage, Windows de 32 bits y scripts de macOS. El `.deb` ya instaló bien; el PPA destino es `ubuntu-tools` (upload solo con pedido).

### Añadido

- AppImage Linux (`./scripts/build-appimage.sh`); el runtime sigue siendo WebKitGTK 4.1 del sistema.
- CI: artefacto `.deb` y AppImage en PR/push; en tag `v*` se adjuntan al GitHub Release.
- Windows x86 (`386`): `dayflow-386.exe` e instalador `dayflow-386-installer.exe`.
- Scripts macOS (`./scripts/build-macos.sh`): `.app` y `.dmg` en una Mac; Wails no cruza Darwin desde Linux.
- Series PPA `jammy` / `noble` / `resolute` (`make ppa-series`; `dput` solo con pedido).
- Docs de instalación por PPA `ppa:alanjmrt94/ubuntu-tools`.

### Mejorado

- Instalador Windows: si WebView2 ya está, no corre el bootstrapper. La demora vista en Wine es esa descarga/setup; `/SkipWebView2` la omite.
- El desinstalador ya no intenta borrar datos de usuario.

## [1.2.2] — 2026-12-27

Sin publicar. El instalador de Windows abre sin admin, deja elegir usuario o sistema, y habla español e inglés.

### Mejorado

- Instalador NSIS: por defecto instala solo para el usuario; se puede elegir Program Files (pide administrador en ese momento).
- El asistente ofrece español e inglés.
- Metadata de Windows: compañía EMZ Apps, producto DayFlow, versión alineada a `VERSION`, copyright 2026 alanjmrt94.

## [1.2.1] — 2026-12-27

Sin publicar. La lengua del icono queda cortada por la curva de la sonrisa.

### Corregido

- En el icono, la lengua ya no se ve entera: la línea de la sonrisa la parte por donde cruza.

## [1.2.0] — 2026-12-27

Guía de primer uso, ayuda de import y atajos visibles.

### Añadido

- Guía «Cómo se usa»: primer uso, import CSV/XLSX y atajos; se puede reabrir desde el panel.
- Tooltips en casillas de listas, renglones vacíos y en el icono de la bandeja.

## [1.1.4] — 2026-12-27

Sin publicar. Incluye el trabajo local posterior a `v1.0.0`.

### Corregido

- Persistencia al cerrar, ocultar o mandar Ctrl+C: flush del plan antes de salir.
- Las líneas extra ya no se recortan al recargar la semana, el mes o un import.
- Ctrl+Z / Ctrl+Y ya no pisan el deshacer nativo mientras se escribe en un renglón.
- Un `settings.json` viejo sin `autoCapitalize` carga el default ON (test).
- Import `.xlsx` cubierto por test (antes solo CSV).

### Añadido

- Enter, Tab, wrap y autocapitalizar en renglones y en metas, compras y «no te olvides».
- En compras (12 ítems fijos) Enter en el último de cada columna no agrega filas.
- Tooltips en español en el panel (herramientas, vistas, tema, sonido, autocap).
- Icono de la app: pizarra semanal y perrito, con la paleta de DayFlow.
- Imagen artística del proyecto en los README (`assets/dayflow.png`).

## [1.0.0] — 2026-11-28

Primera versión pública del almanaque digital de heladera.

### Añadido

- Pizarra semanal (layouts standard / shopping / botanical) y almanaque mensual.
- Ocho temas visuales (cats, cacti, llamas, dogs, botanical, minimal, unicorn, gopher).
- Fibrón / lápiz / borrador, sonido de tapita opcional, bandeja del sistema.
- Persistencia JSON local en `~/.config/dayflow/` (sin cuenta ni nube).
- Import de plan semanal desde `.csv` / `.xlsx`.
- Empaquetado local `.deb` (`make deb`) y scripts Linux / Windows (NSIS).
- CI mínimo: `go test` + TypeScript check del frontend.

### Notas

- Deshacer/rehacer cubre trazos y «limpiar»; el texto usa el undo del campo.
- El import de plan requiere la app de escritorio (no el mock Vite en browser).
- Publicación PPA / instalador Windows: scripts listos; upload bajo pedido.
