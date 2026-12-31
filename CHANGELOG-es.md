# Changelog

Notas en inglés: [CHANGELOG.md](CHANGELOG.md).

Novedades y cambios de DayFlow, de la versión más reciente a la más antigua.

## [1.9.3] — 2026-12-31

Empaquetado PPA para arm64. Todavía no publicado.

### Cambiado

- El source del PPA incluye el toolchain Go `linux-amd64` y `linux-arm64`; el builder elige según la arquitectura.
- Series de upload locales: `jammy`, `noble`, `resolute`, `stonking`.
- Las descripciones de catálogo quedan en inglés por defecto (desktop, AppStream, Snap, MSIX, Wails). El español va en `Comment[es]` / `xml:lang="es"`.
- Notas de versión: inglés en `CHANGELOG.md`, español en `CHANGELOG-es.md`.

## [1.9.2] — 2026-12-30

Mejora de CI y docs de la release publicada.

### Cambiado

- README: la última GitHub Release apunta a la versión actual.
- CI: acciones `setup-go`, `setup-node`, artefactos y `action-gh-release` pineadas a SHA.

## [1.9.1] — 2026-12-30

Corrección del compile Windows en CI.

### Corregido

- El job Windows corre `npm ci` en un subshell y después `make frontend` desde la raíz.
- El idioma de UI en Windows usa `GetUserPreferredUILanguages`; `GetUserDefaultUILanguage` no está en `golang.org/x/sys`.

## [1.9.0] — 2026-12-30

Planificación doméstica y higiene del store.

### Añadido

- Cada renglón tiene id; se puede arrastrar a otro día.
- Plantillas de semana y exportar CSV/XLSX (inverso del import).
- Importar plan del mes e ICS; traer un calendario https publicado.
- Varios hogares locales; el panel elige y crea perfiles.
- Cumpleaños con fecha se archivan y vuelven cada año; tilde por año.
- Stickers locales y modo heladera (pantalla completa suave).
- Recortes de referencia para gatos, perros y hojas botánicas.
- Recetas Flatpak, Snap, AppImageHub y MSIX, sin publicar.

### Cambiado

- Store JSON en `0600`, tmp único, respeta `XDG_CONFIG_HOME`.
- `openExternal` solo abre `https://`.
- Firma Windows usa TSA `https://timestamp.digicert.com`.
- Makefile y docs pinean `wails@v2.16.0` y `npm ci`.
- Un tag `v*` falla en CI si falta el PFX de Authenticode (no publica `.exe` sin firma).
- CI: checkout pineado a SHA.
- El clic del fibrón cambia de tono según el tema.
- Deshacer también agrupa el texto de la pizarra.

## [1.8.6] — 2026-12-28

Sin publicar. CI con permisos mínimos.

### Cambiado

- Workflow: `permissions: contents: read` y checkout con `persist-credentials: false`.

## [1.8.5] — 2026-12-28

Sin publicar. Serie PPA `stonking`.

### Cambiado

- Series de upload PPA: se suma `stonking`.

## [1.8.4] — 2026-12-28

Sin publicar. Hashes de descargas de empaquetado.

### Cambiado

- `appimagetool` y el bootstrapper WebView2 se contrastan con SHA256 pineado.

## [1.8.3] — 2026-12-28

Sin publicar. Firma Windows más cerrada.

### Cambiado

- La contraseña del PFX va a un temporal modo 600 (`osslsigncode -readpass`).
- `sign-windows.sh` no asume `~/Projects/...`; hace falta `SHARED_KEYS` o `AUTHENTICODE_*`.

## [1.8.2] — 2026-12-28

Sin publicar. PFX del CI con permisos restrictivos.

### Cambiado

- El job Windows escribe el PFX con `umask 077`, `chmod 600` y lo borra al salir.

## [1.8.1] — 2026-12-28

Sin publicar. El import de semana ya no expone la ruta cruda por Wails.

### Cambiado

- `ImportWeekFromFile` deja de exportarse; la UI usa `ImportWeekDialog`.

## [1.8.0] — 2026-12-28

Sin publicar. UI bilingüe.

### Añadido

- Idioma de interfaz `auto|es|en` (menú, bandeja y textos). Default `auto` (locale del SO; si no es ES/EN → inglés).

## [1.7.10] — 2026-12-28

Sin publicar. Los IDs de semana y mes se validan antes de tocar el disco.

### Corregido

- Los IDs de semana y mes se validan (`YYYY-Www` / `YYYY-MM`) antes de armar rutas del store.
- El CI no inyecta secretos Authenticode en jobs de `pull_request`.

### Cambiado

- El helper multi-serie del PPA queda local; el CI corre el sanitizer de docs.

## [1.7.9] — 2026-12-27

Al dibujar, la barra se contrae igual que al escribir.

### Cambiado

- Con el fibrón, el marcador, el lápiz o el borrador activos, la barra de menú se contrae a lo ancho y sigue al 50% transparente. Al acercar el mouse se agranda y se ve completa.

## [1.7.8] — 2026-12-27

Sin publicar. Al escribir, la barra se contrae a lo ancho y se mantiene al 50%.

### Corregido

- Mientras se escribe, la barra de menú se contrae en horizontal hasta ocupar poco espacio y sigue al 50% transparente. Al acercar el mouse se agranda y se ve completa.

## [1.7.7] — 2026-12-27

Sin publicar. Acerca de muestra la versión de la app.

### Añadido

- El diálogo **Acerca de…** muestra la versión actual de DayFlow.

## [1.7.6] — 2026-12-27

Sin publicar. Al escribir, la barra se achica y no vuelve a opaca.

### Corregido

- Al escribir en un renglón, la barra se contrae y se mantiene al 50% transparente. Tab ya no la vuelve opaca. Al acercar el mouse, se agranda de nuevo.

## [1.7.5] — 2026-12-27

Sin publicar. Al escribir, la barra de menú se contrae y al acercar el mouse se agranda.

### Cambiado

- Mientras se escribe en un renglón, la barra de menú se minimiza con una animación de contracción. Al acercar el mouse, vuelve a su tamaño.

## [1.7.4] — 2026-12-27

Sin publicar. La barra de menú sí queda al 50% en reposo.

### Corregido

- Mover el mouse por la pizarra o dejar un botón con foco ya no mantiene la barra opaca. Tras unos segundos o al sacar el mouse, se ve al 50% transparente.

## [1.7.3] — 2026-12-27

Sin publicar. La barra de menú en reposo queda al 50% de opacidad.

### Cambiado

- Tras unos segundos o al desenfocar el mouse, la barra de menú se ve al 50% transparente y sigue usable. Al pasar el mouse o enfocarla vuelve a opaca.

## [1.7.2] — 2026-12-27

Sin publicar. El menú queda visible en el almanaque de la abuela.

### Corregido

- En **El almanaque de la abuela** el menú no se oculta y queda por encima del papel, para poder cambiar de tema y salir.

## [1.7.1] — 2026-12-27

Sin publicar. Correcciones de arranque, guardado, dibujo y del almanaque de la abuela.

### Corregido

- Si falla la carga inicial, DayFlow muestra el error en lugar de quedarse en «Cargando…». Semana y mes se cargan antes de marcar la app lista.
- Cambiar de semana o de mes ya no deja el id adelantado si falla la lectura del plan.
- Si el guardado de ajustes falla, la pantalla vuelve al tema y a los valores anteriores.
- En el navegador, una semana o un mes incompletos en `localStorage` se rellenan como en el escritorio.
- El click derecho no pisa un trazo que todavía se está dibujando. Con Borrador, el click derecho usa el mismo paño que el click izquierdo.
- El tema de la abuela bloquea importar, limpiar, deshacer y cambiar de semana o de mes. El mes y el año del papel se recalculan si la app queda abierta. Si el easter egg está apagado, no se guarda el tema oculto.
- La bandeja espera hasta 1,5 s el flush del frontend al ocultar o salir.

## [1.7.0] — 2026-12-27

Sin publicar. Click derecho para borrar según la herramienta.

### Añadido

- Click derecho en la pizarra borra el trazo que se toca. El fibrón invierte la punta blanca, el lápiz usa goma y el marcador borra más grande. Sobre un renglón editable se abre el menú de copiar / pegar.

## [1.6.0] — 2026-12-27

Sin publicar. Easter egg del almanaque de la abuela.

### Añadido

- En **Acerca de…**, el checkbox «prefiero el almanaque de toda la vida» habilita el tema **El almanaque de la abuela**.
- Ese tema muestra un almanaque de papel al 50% de la ventana, con el año al día (en diciembre, el año siguiente) y no deja escribir: aparece la abuela tejiendo y el aviso de lápiz y papel.

## [1.5.0] — 2026-12-27

Sin publicar. Browser pack junto a la app de escritorio, vista Android por día o sección, menú Ayuda / Acerca de, e import CSV en el navegador. El fibrón oscurece solo el tramo que se vuelve a pasar.

### Añadido

- Browser pack: la misma pizarra en el navegador; la app de escritorio conserva bandeja y diálogos nativos. En el browser los datos quedan en `localStorage`.
- Import de semana en el navegador: selector de `.csv`. El `.xlsx` sigue en el diálogo nativo de escritorio.
- Vista Android / mobile (solo browser o viewport chico): día o sección, teclado del sistema, fibrón táctil y menú a ancho completo. El escritorio Wails no cambia de layout.
- Menú **Ayuda** y **Acerca de…**: icono del README, desarrollador, GitHub y Discord.

### Corregido

- El fibrón ya no toma un trazo nuevo (la barra de la A) como si se hubiera remarcado todo el contorno.
- Al pasar de nuevo por el mismo lugar, solo esa parte se oscurece (`strengths[]` por punto).
- La mancha del fibrón pide 320 ms quieto (antes 160 ms).

## [1.4.1] — 2026-12-27

Sin publicar. En Linux se ocultan los avisos DRM del driver Intel en PCs híbridas; hay workaround WebKit para Ubuntu.

### Mejorado

- Arranque Linux: se silencian por defecto las líneas `DRM_IOCTL_VERSION, unsupported drm device…` del driver de medios Intel. `DAYFLOW_VERBOSE=1` las vuelve a mostrar.
- Workaround Ubuntu: `DAYFLOW_WEBKIT_SAFE=1` desactiva el renderer DMA-BUF de WebKit (ventana negra, vacía o parpadeo).
- Documentación: variables `DAYFLOW_*` en README y detalle técnico en `.cursor/docs/display.md`.

## [1.4.0] — 2026-12-27

Sin publicar. Fibrón con tinta por tramo, marcador de pizarra, lápiz gris, borrador tipo paño, paleta pineable y trazo visible mientras se escribe.

### Añadido

- Herramienta **Marcador**: negro de pizarra, grosor con ~20% de diferencia según velocidad, más fácil de borrar.
- Paleta del fibrón: rueda / selector; rojo, azul y verde se personalizan y quedan pineados; el negro es fijo.
- Cursores distintos según la herramienta.

### Corregido

- El trazo se ve mientras se escribe, no solo al soltar.
- La tinta del fibrón ya no aclara lo ya escrito: se gasta en el tramo siguiente. Rápido se vacía antes; lento conserva color. Apoyar deja mancha; pasar por un trazo lo oscurece. Al soltar y volver a apoyar, la tinta vuelve al 100%.
- Con el menú abierto, un clic afuera o en la pizarra lo cierra y empieza a trazar.
- El lápiz queda en gris oscuro, sin la paleta del fibrón.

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

---

## Versionado (desarrollo)

Formato Keep a Changelog + SemVer `vMAJOR.MINOR.PATCH` (tags `v1.x.y`).

Desde **v1.0.0**:
- Feature nueva → `MINOR + 1` y `PATCH = 0`
- Bug, corrección o mejora → `PATCH + 1`
- Tras publicar, los patch siguen sumando; una feature posterior sube MINOR y reinicia PATCH
- MAJOR solo a pedido o tras un refactor / rediseño grande

Cálculo desde `v1.0.0`: feature de edición → patch undo/import/tooltips/icono → feature de guía y ayudas (`v1.2.0`) → corrección de la lengua del icono (`v1.2.1`) → instalador Windows con alcance e idiomas (`1.2.2`) → AppImage, Windows x86 y scripts macOS (`1.3.0`) → atajos, accesibilidad y rendimiento (`1.3.1`) → firma Windows obligatoria al generar (`1.3.2`) → audit npm y allowScripts (`1.3.3`) → herramientas de pizarra y paleta (`1.4.0`) → arranque Linux más limpio (`1.4.1`) → browser pack, Android, Ayuda / Acerca de = **1.5.0** → easter egg del almanaque de la abuela = **1.6.0** → click derecho para borrar = **1.7.0** → correcciones de arranque, guardado y dibujo = **1.7.1** → menú visible en el almanaque de la abuela = **1.7.2** → barra de menú al 50% en reposo = **1.7.3** → la barra sí se atenúa en reposo = **1.7.4** → la barra se contrae al escribir = **1.7.5** → al escribir la barra se achica y no vuelve a opaca = **1.7.6** → Acerca de muestra la versión = **1.7.7** → al escribir la barra se contrae a lo ancho y sigue al 50% = **1.7.8** → al dibujar la barra se contrae igual = **1.7.9** → validar IDs de semana/mes y CI Authenticode = **1.7.10** → UI ES/EN = **1.8.0** → import por diálogo = **1.8.1** → PFX CI = **1.8.2** → firma Windows = **1.8.3** → hashes de descarga = **1.8.4** → stonking = **1.8.5** → permisos CI = **1.8.6** → planificación doméstica = **1.9.0** → compile Windows en CI = **1.9.1**.
