<p align="center">
  <img src="build/appicon.png" alt="DayFlow" width="96" height="96">
</p>

# DayFlow

**v1.0.0** · Open source · [Español](README-es.md) · [CI](.github/workflows/ci.yml) · [Changelog](CHANGELOG.md)  
by [alanjmrt94](https://github.com/alanjmrt94) · License [MIT](LICENSE)

The **digital fridge almanac**: the family board that used to live on the refrigerator door — themed weeks, a month at a glance, margin notes, and marker ink — now on your desktop.

Ubuntu (Linux) first; Windows packaging scripts included. **Go** + **Wails v2** + **React / Vite**. No account. No cloud. Just JSON under `~/.config/dayflow/`.

## Concept

Productivity apps sell dashboards. DayFlow sells the **fridge door**.

A large ruled poster (think 21×30 magnetic board): seven day columns, “importante”, goals, birthdays, shopping lists, soft themes, and a **fibrón** that feels a little imperfect on purpose. Glance once, know the week.

## Features

- **Weekly board** — seven columns + Important / goals / birthdays (special layouts for llamas & botanical)
- **Eight themes** — cats, cacti, llamas, dogs, botanical, minimal, unicorn, gopher
- **Monthly almanac** — grid + free margin notes
- **Marker ink** — thick strokes, worn mode, optional cap-click sound
- **CSV / XLSX import** — attach a week plan file (desktop app)
- **Local only** — `~/.config/dayflow/`; tray + frameless window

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
- [x] Local `.deb` / Windows NSIS scripts · CI on push/tags
- [ ] Art polish vs private design refs · publish PPA on request
- [ ] Browser pack (evolution C)

Versioning: SemVer **`vMAJOR.MINOR.PATCH`** (tags like TrVwBot). This release is **v1.0.0**.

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
| `~/.config/dayflow/settings.json` | Theme, sound, view, marker color, window size |
| `~/.config/dayflow/week-YYYY-Www.json` | Weekly board |
| `~/.config/dayflow/month-YYYY-MM.json` | Monthly almanac |

Entrypoint: root [`main.go`](main.go) (Wails `//go:embed`). See [`cmd/README.md`](cmd/README.md).

## Layout

```
DayFlow/
├── assets/                  # Public tray icon (references/ is private / gitignored)
├── build/                   # Wails icons / Windows NSIS (bin/ gitignored)
├── debian/                  # .deb / PPA (upload only on request)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app
├── packaging/               # .desktop
├── scripts/                 # build-linux / build-windows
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

1. Art polish / Gopher detail  
2. Publish `.deb` to PPA + Windows smoke (on request)  
3. Browser pack  

Notes: undo = marker strokes / clear only; CSV/XLSX import = desktop app (not the Vite mock).

## License

[MIT](LICENSE)
