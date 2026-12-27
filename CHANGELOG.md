# Changelog

Formato Keep a Changelog + SemVer `vMAJOR.MINOR.PATCH` (tags `v1.x.y`).

Desde **v1.0.0**:
- Feature nueva → `MINOR + 1` y `PATCH = 0`
- Bug, corrección o mejora → `PATCH + 1`
- Tras publicar, los patch siguen sumando; una feature posterior sube MINOR y reinicia PATCH
- MAJOR solo a pedido o tras un refactor / rediseño grande

Cálculo desde `v1.0.0` (última publicada): persistencia y líneas extra (patch, luego reiniciados) → feature de edición → patch de undo, import, tooltips e icono → feature de guía y ayudas = **1.2.0**.

## [1.2.0] — 2026-12-27

Sin publicar. Guía de primer uso, ayuda de import y atajos visibles.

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

Primera versión pública del almanaque digital de la heladera.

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
