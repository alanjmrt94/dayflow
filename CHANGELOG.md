# Changelog

Formato Keep a Changelog + SemVer `vMAJOR.MINOR.PATCH` (estilo TrVwBot: tags `v1.x.y`).

- **MINOR** — lote temático / capacidades nuevas
- **PATCH** — acumulado de feat/fix dentro del minor
- Primera release pública: **1.0.0**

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
