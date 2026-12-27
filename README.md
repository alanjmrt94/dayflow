<p align="center">
  <img src="assets/dayflow.png" alt="DayFlow" width="220" height="220">
</p>

# DayFlow

**v1.1.4** · Open source · [Español](README-es.md) · [CI](.github/workflows/ci.yml) · [Changelog](CHANGELOG.md)  
by [alanjmrt94](https://github.com/alanjmrt94) · License [MIT](LICENSE)

The **digital fridge almanac**: the family board that used to live on the refrigerator door — themed weeks, a month at a glance, margin notes, and marker ink — now on your desktop.

Ubuntu (Linux) first; Windows packaging scripts included. **Go** + **Wails v2** + **React / Vite**. No account. No cloud. Just JSON under `~/.config/dayflow/`.

## Concept

Productivity apps sell dashboards. DayFlow sells the **fridge door**.

A large ruled poster (think 21×30 magnetic board): seven day columns, “importante”, goals, birthdays, shopping lists, soft themes, and a **fibrón** that feels a little imperfect on purpose. Glance once, know the week.

## Features

- **Weekly board** — seven columns + Important / goals / birthdays (special layouts for llamas & botanical)
- **Ruled lines and lists** — Enter moves down, Tab cycles days or checklist items, automatic wrap, autocapitalize (can be turned off); Ctrl+Z in a field undoes the text
- **Eight themes** — cats, cacti, llamas, dogs, botanical, minimal, unicorn, gopher
- **Monthly almanac** — grid + free margin notes
- **Marker ink** — thick strokes, worn mode, optional cap-click sound
- **CSV / XLSX import** — attach a week plan file (desktop app)
- **Local only** — `~/.config/dayflow/`; saves on edit, hide and quit; tray + frameless window

## Themes

| ID | Name | Layout |
|----|------|--------|
| `cats` | Cats | Standard (yellow labels, red footer) |
| `cacti` | Cacti | Standard (pink band) |
| `llamas` | Llamas | Shopping (`DEBO COMPRAR!`) |
| `dogs` | Pichichos | Standard |
| `botanical` | Botanical | Mon–Fri + Sat/Sun stacked |
| `minimal` | Minimal pastels | Clean standard |
| `unicorn` | Unicorn | Standard |
| `gopher` | Golang | Standard (gopher row + Go accents) |

## Stack

- **Go** — domain, JSON store, Wails bindings
- **Wails v2** — desktop shell + webview
- **React + TypeScript + Vite** — board and almanac UI

## Status

- [x] Weekly + monthly boards, themes, marker, tray
- [x] Excel/CSV week import
- [x] Save on quit · Enter/Tab/wrap/autocap on ruled lines and checklists
- [x] Local `.deb` / Windows NSIS scripts · CI on push/tags
- [x] App icon and project image
- [ ] Art polish vs private design refs · publish PPA on request (destination TBD)
- [ ] Browser pack (evolution C)

Versioning: SemVer **`vMAJOR.MINOR.PATCH`**. A new feature bumps MINOR and resets PATCH to 0; a bug, fix or improvement bumps PATCH. MAJOR only on request or a large redesign. This version is **v1.1.4**.

## Requirements

- Go 1.22+
- Node.js / npm
- [Wails CLI](https://wails.io) (`go install github.com/wailsapp/wails/v2/cmd/wails@latest`)
- Ubuntu: `libwebkit2gtk-4.1-dev` (Makefile uses `-tags webkit2_41`)

```bash
make doctor   # go, wails, npm, webkit2gtk-4.1
```

## Quick start

```bash
make doctor
make run          # frontend + binary (no Wails CLI sponsor footer)
make dev          # hot reload
```

Data: `~/.config/dayflow/` (`settings.json`, `week-*.json`, `month-*.json`).  
Wayland: default `GDK_BACKEND=x11`. Override with `DAYFLOW_WAYLAND=1` or `DAYFLOW_GDK_BACKEND=…`.

UI-only mock (no Wails):

```bash
cd frontend && npm install && npm run dev
```

### Config

| File | Purpose |
|------|---------|
| `~/.config/dayflow/settings.json` | Theme, sound, view, marker color, autocapitalize, window size |
| `~/.config/dayflow/week-YYYY-Www.json` | Weekly board |
| `~/.config/dayflow/month-YYYY-MM.json` | Monthly almanac |

Entrypoint: root [`main.go`](main.go) (Wails `//go:embed`). See [`cmd/README.md`](cmd/README.md).

## Layout

```
DayFlow/
├── assets/                  # Project image and tray icon
├── build/                   # Wails icons / Windows NSIS (bin/ gitignored)
├── debian/                  # .deb / PPA (upload only on request)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app
├── packaging/               # .desktop
├── scripts/                 # build-linux / build-windows / generate-icon
├── VERSION
├── main.go
└── Makefile
```

## Development

```bash
make tidy && make test && make build
```

- Identifiers: **English** · Product copy / [`README-es.md`](README-es.md): **Spanish**
- Commits: Conventional Commits · Packaging: `make deb` / [`scripts/`](scripts/)

## Roadmap

1. Rebuild the `.deb` and close-out tests for 1.1.4 (desktop import + install); if OK and requested: tag `v1.1.4` / push  
2. Art polish / Gopher detail  
3. PPA: destination TBD (`ubuntu-tools` vs `apps` or another name). Upload only on request. Windows smoke (on request)  
4. Browser pack  

Notes: undo = marker strokes / clear only; CSV/XLSX import = desktop app (not the Vite mock).

## License

[MIT](LICENSE)
