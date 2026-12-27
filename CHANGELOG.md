# Changelog

Formato Keep a Changelog + SemVer `vMAJOR.MINOR.PATCH` (estilo TrVwBot: tags `v1.x.y`).

- **MINOR** — lote temático / capacidades nuevas
- **PATCH** — acumulado de feat/fix dentro del minor
- Primera release pública: **1.0.0**

## [1.0.2] — 2026-12-25

Parche local: mismos atajos de edición en las listas y undo del renglón.

### Corregido

- Ctrl+Z / Ctrl+Y ya no pisan el deshacer nativo mientras se escribe en un renglón.
- Un `settings.json` viejo sin `autoCapitalize` carga el default ON (test).
- Import `.xlsx` cubierto por test (antes solo CSV).
- El import CSV/XLSX ya no recorta líneas extra: completa el mínimo y conserva el resto.

### Añadido

- Enter, Tab, wrap y autocapitalizar también en metas, compras y «no te olvides».
- En compras (12 ítems fijos) Enter en el último de cada columna no agrega filas.
- Tooltips en español en el panel (herramientas, vistas, tema, sonido, autocap).
- Icono de la app: pizarra semanal y perrito, con la paleta de DayFlow.
- Imagen artística del proyecto en los README (`assets/dayflow.png`).

## [1.0.1] — 2026-12-25

Parche local: guardar siempre y editar las líneas de la pizarra.

### Corregido

- Persistencia al cerrar, ocultar o mandar Ctrl+C: flush del plan antes de salir.
- Las líneas extra ya no se recortan al recargar la semana o el mes.

### Añadido

- Enter baja de renglón; en el último agrega una fila a todos los días.
- Tab / Shift+Tab cicla días, siempre a la primera línea.
- El texto que no entra pasa a la línea de abajo.
- Autocapitalizar al escribir (activo por defecto, se apaga en el panel).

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
