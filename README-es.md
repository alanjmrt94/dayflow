<p align="center">
  <img src="build/appicon.png" alt="DayFlow" width="96" height="96">
</p>

# DayFlow

**v1.0.0** · Open source · [English](README.md) · [CI](.github/workflows/ci.yml) · [Changelog](CHANGELOG.md)  
por [alanjmrt94](https://github.com/alanjmrt94) · Licencia [MIT](LICENSE)

El **almanaque digital de la heladera**: la pizarra familiar de la puerta del refrigerador — semanas con tema, el mes de un vistazo, notas al margen y trazo de fibrón — ahora en el escritorio.

Ubuntu (Linux) primero; scripts de empaquetado Windows incluidos. **Go** + **Wails v2** + **React / Vite**. Sin cuenta. Sin nube. Solo JSON en `~/.config/dayflow/`.

## Concepto

Las apps de productividad venden tableros. DayFlow vende la **puerta de la heladera**.

Un cartel grande con cuadraditos (papel mate / pizarra magnética 21×30): siete columnas de días, “importante”, metas, cumpleaños, compras, temas suaves y un **fibrón** un poco imperfecto a propósito. Una mirada y sabés la semana.

## Características

- **Pizarra semanal** — siete columnas + Importante / metas / cumpleaños (layouts llamas y botánico)
- **Ocho temas** — gatos, cactus, llamas, pichichos, botánico, minimal, unicornio, gopher
- **Almanaque mensual** — grilla + notas sueltas en el margen
- **Fibrón** — trazo grueso, modo gastado, sonido de tapita opcional
- **Import CSV / XLSX** — adjuntar el plan de la semana (app de escritorio)
- **Solo local** — `~/.config/dayflow/`; bandeja + ventana frameless

## Temas

| ID | Nombre | Layout |
|----|--------|--------|
| `cats` | Gatos | Estándar (etiquetas amarillas, pie rojo) |
| `cacti` | Cactus | Estándar (banda rosa) |
| `llamas` | Llamas | Compras (`DEBO COMPRAR!`) |
| `dogs` | Pichichos | Estándar |
| `botanical` | Botánico | Lun–Vie + Sáb/Dom apilados |
| `minimal` | Minimal pasteles | Estándar limpio |
| `unicorn` | Unicornio | Estándar |
| `gopher` | Golang | Estándar (fila de gophers + acentos Go) |

## Stack

- **Go** — dominio, store JSON, bindings Wails
- **Wails v2** — shell de escritorio + webview
- **React + TypeScript + Vite** — UI de pizarra y almanaque

## Estado

- [x] Semana + mes, temas, fibrón, bandeja
- [x] Import Excel/CSV de la semana
- [x] Scripts `.deb` / NSIS locales · CI en push/tags
- [ ] Pulido de arte · publicar PPA bajo pedido
- [ ] Browser pack (evolución C)

Versionado: SemVer **`vMAJOR.MINOR.PATCH`** (tags al estilo TrVwBot). Esta release es **v1.0.0**.

## Requisitos

- Go 1.22+
- Node.js / npm
- [Wails CLI](https://wails.io) (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)
- Ubuntu: `libwebkit2gtk-4.1-dev` (Makefile usa `-tags webkit2_41`)

```bash
make doctor   # go, wails, npm, webkit2gtk-4.1
```

## Inicio rápido

```bash
make doctor
make run          # frontend + binario (sin footer sponsor del CLI Wails)
make dev          # recarga en caliente
```

Datos: `~/.config/dayflow/` (`settings.json`, `week-*.json`, `month-*.json`).  
Wayland: por defecto `GDK_BACKEND=x11`. Override: `DAYFLOW_WAYLAND=1` o `DAYFLOW_GDK_BACKEND=…`.

Solo UI (mock sin Wails):

```bash
cd frontend && npm install && npm run dev
```

### Configuración

| Archivo | Uso |
|---------|-----|
| `~/.config/dayflow/settings.json` | Tema, sonido, vista, color de fibrón, tamaño de ventana |
| `~/.config/dayflow/week-YYYY-Www.json` | Pizarra semanal |
| `~/.config/dayflow/month-YYYY-MM.json` | Almanaque mensual |

Entrypoint: [`main.go`](main.go) en la raíz. Ver [`cmd/README.md`](cmd/README.md).

## Estructura

```
DayFlow/
├── assets/                  # Icono de bandeja público (references/ privado / gitignored)
├── build/                   # Iconos Wails / NSIS (bin/ ignorado)
├── debian/                  # .deb / PPA (upload solo con pedido)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app
├── packaging/               # .desktop
├── scripts/                 # build-linux / build-windows
├── VERSION
├── main.go
└── Makefile
```

## Desarrollo

```bash
make tidy && make test && make build
```

- Identificadores: **inglés** · UI / este README: **español**
- Commits: Conventional Commits · Empaquetado: `make deb` / [`scripts/`](scripts/)

## Roadmap

1. Pulido de arte / detalle Gopher  
2. Publicar `.deb` en PPA + smoke Windows (bajo pedido)  
3. Browser pack  

Notas: deshacer = solo trazos / limpiar; import CSV/XLSX = app de escritorio (no el mock Vite).

## Licencia

[MIT](LICENSE)
