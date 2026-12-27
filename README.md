<p align="center">
  <img src="assets/dayflow.png" alt="DayFlow" width="220" height="220">
</p>

# DayFlow

**v1.3.3** · Open source · [Español](README-es.md) · [CI](.github/workflows/ci.yml) · [Changelog](CHANGELOG.md) · [PPA ubuntu-tools](https://launchpad.net/~alanjmrt94/+archive/ubuntu/ubuntu-tools)  
by [alanjmrt94](https://github.com/alanjmrt94) · License [MIT](LICENSE)

The **digital fridge almanac**: the family board that used to live on the refrigerator door — themed weeks, a month at a glance, margin notes, and marker ink — now on your desktop.

Ubuntu (Linux) first; Windows amd64/x86 and macOS scripts. **Go** + **Wails v2** + **React / Vite**. No account. No cloud. Just JSON under `~/.config/dayflow/`.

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
- [x] Local `.deb` / AppImage / NSIS amd64+x86 / macOS scripts · CI Ubuntu + Windows release binaries
- [x] App icon and project image
- [x] First-use guide, import help and visible shortcuts
- [x] `.deb` installed on Ubuntu · PPA destination `ubuntu-tools` (upload on request)
- [x] Expanded shortcuts, basic accessibility and a lighter board
- [x] Lab Authenticode signature on Windows `.exe` files at build time
- [ ] Art polish · real Mac smoke · SignPath
- [ ] Browser pack (evolution C)

Versioning: SemVer **`vMAJOR.MINOR.PATCH`**. A new feature bumps MINOR and resets PATCH to 0; a bug, fix or improvement bumps PATCH. MAJOR only on request or a large redesign. This version is **v1.3.3**.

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

### Install on Ubuntu

Local `.deb`:

```bash
sudo apt install ./dist/dayflow_*_amd64.deb
```

PPA (once published; upload stays on request):

```bash
sudo add-apt-repository ppa:alanjmrt94/ubuntu-tools
sudo apt update
sudo apt install dayflow
```

PPA series: jammy (22.04), noble (24.04), resolute (26.04). DayFlow is multi-OS and stays outside the umbrella repo; the `.deb` uses the same PPA as kps.

AppImage (needs host `libwebkit2gtk-4.1-0` and `libgtk-3-0`):

```bash
chmod +x DayFlow-*-x86_64.AppImage
./DayFlow-*-x86_64.AppImage
```

Windows: `dayflow-amd64-installer.exe` (64-bit) or `dayflow-386-installer.exe` (x86). `./scripts/build-windows.sh` Authenticode-signs the `.exe` files with the lab cert (`EMZ Apps`). macOS: `./scripts/build-macos.sh` on a Mac.

## How to use

Type on any ruled line. Enter moves down; Tab jumps to the next day or checklist item. Turn the marker on with ON, top right. DayFlow saves by itself. × sends the window to the tray; click the tray icon to bring it back.

To load a plan, switch to Week view, open the panel and choose “Adjuntar plan de la semana…”. Use a `.csv` or `.xlsx` with columns Monday–Sunday, important, this week, goals, birthdays and shopping. It replaces this week’s text and keeps marker strokes. Import runs only in the desktop app.

Ctrl+Z / Ctrl+Y in a line undoes the text. Outside a line they undo strokes and clearing. Ctrl+1 / Ctrl+2 switches Week or Month; Ctrl+← / Ctrl+→ moves the week or month; Ctrl+, opens the panel; Ctrl+I imports; Ctrl+S saves; F1 opens the guide; Escape closes. “Cómo se usa” in the panel reopens the short guide.

UI-only mock (no Wails):

```bash
cd frontend && npm install && npm run dev
```

### Config

| File | Purpose |
|------|---------|
| `~/.config/dayflow/settings.json` | Theme, sound, view, marker color, autocapitalize, guide seen, window size |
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
├── internal/                # domain, store, themes, import/excel, app, trayicon
├── packaging/               # .desktop / AppImage AppStream
├── scripts/                 # linux / windows / macos / appimage / icon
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
- Tray: Linux/macOS embed `internal/trayicon/trayicon.png`; Windows embeds `trayicon.ico` (`systray` cannot load PNG). Regenerate with `python3 scripts/generate-icon.py`

## Roadmap

1. Art polish / Gopher detail  
2. PPA `ubuntu-tools`: upload only on request (`make ppa-series` / `dput`)  
3. Real Mac smoke · SignPath when the project is accepted  
4. Browser pack  

Notes: undo = marker strokes / clear only; CSV/XLSX import = desktop app (not the Vite mock).

## License

[MIT](LICENSE)
