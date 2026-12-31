<p align="center">
  <img src="assets/dayflow.png" alt="DayFlow" width="220" height="220">
</p>

# DayFlow

**v1.9.3** · Open source · [Español](README-es.md) · [What's new](CHANGELOG.md) · [Downloads](https://github.com/alanjmrt94/dayflow/releases)  
by [alanjmrt94](https://github.com/alanjmrt94) · Launchpad: [~alanjmrt94](https://launchpad.net/~alanjmrt94) · PPA: [ubuntu-tools](https://launchpad.net/~alanjmrt94/+archive/ubuntu/ubuntu-tools) · License [MIT](LICENSE)

The **digital fridge almanac**: the family board that used to live on the refrigerator door — themed weeks, a month at a glance, margin notes, and marker ink.

No account. No cloud. Your data stays on your machine.

The UI ships Spanish and English. Default language is **Auto (system)**. Change it in the menu, or leave it on auto to follow the OS locale.

## What's new

The current working version is **1.9.3**. Summary:

- The PPA source ships Go for amd64 and arm64 so Launchpad can build both architectures
- Catalog descriptions default to English, with Spanish desktop and AppStream complements
- GitHub Actions in CI are pinned to commit SHAs
- Windows CI compiles again: frontend from the repo root, and UI language via `x/sys`
- Line items with ids, drag between days, week templates, week export, month and ICS import
- Several local homes; birthdays with a date that return every year
- Local stickers and fridge mode
- Store files mode 0600, `XDG_CONFIG_HOME`, and https-only external links
- UI in Spanish and English, with Auto following the OS locale
- Week import from the UI goes through the file dialog; the raw path helper is no longer exported
- CI writes the Authenticode PFX with umask 077, mode 600, and deletes it afterwards
- Windows signing keeps the PFX password in a mode-600 temp file and does not assume home paths
- AppImage and WebView2 downloads are checked against a pinned SHA256
- PPA upload series include `stonking`
- CI uses `permissions: contents: read` and checkout without persisted credentials
- Week and month IDs are validated (`YYYY-Www` / `YYYY-MM`) before the store builds a file path
- Pull request CI no longer receives Authenticode secrets
- While writing or drawing, the menu bar collapses horizontally, stays at 50% opacity, and expands fully when the pointer approaches
- About shows the app version
- While writing, the menu bar shrinks and stays faded; approaching with the pointer expands it again
- The idle menu bar stays at 50% opacity and remains usable
- Grandma’s paper almanac keeps the menu visible so you can leave the theme
- Fixes for startup, save, week/month navigation, and right-click erase
- Right-click erases by tool; editable lines keep the copy/paste menu
- Easter egg: grandma’s paper almanac, unlocked from a checkbox in About
- The same board in the browser and on the desktop
- On a phone: day or section view, system keyboard, and touch marker
- **Ayuda** and **Acerca de…** in the menu
- Retracing with the fibrón darkens only that part

Each version is listed in the [changelog](CHANGELOG.md).

The latest GitHub Release is **v1.9.2**.

## Download and install

Get the files from **[GitHub Releases](https://github.com/alanjmrt94/dayflow/releases)**.

### Ubuntu / Linux

**`.deb`** (recommended):

```bash
sudo apt install ./dayflow_*_amd64.deb
```

You can also use the PPA once the package is published there:

```bash
sudo add-apt-repository ppa:alanjmrt94/ubuntu-tools
sudo apt update
sudo apt install dayflow
```

PPA series: jammy (22.04), noble (24.04), resolute (26.04), stonking (26.10).

**AppImage** (needs `libwebkit2gtk-4.1-0` and `libgtk-3-0`):

```bash
chmod +x DayFlow-*-x86_64.AppImage
./DayFlow-*-x86_64.AppImage
```

If the window is black, empty, or flickering:

```bash
DAYFLOW_WEBKIT_SAFE=1 dayflow
```

### Windows

- 64-bit: `dayflow-amd64-installer.exe`
- 32-bit: `dayflow-386-installer.exe`

Standalone `.exe` files are also available if you skip the installer.

### macOS

When a build is published, open the `.dmg` or the app. The packaging script runs on a Mac.

## How to use

Type on any ruled line. Enter moves down; Tab jumps to the next day or checklist item. Turn the marker on with ON, top right. Retracing a stroke darkens only that part. Right-click erases what you touch, by tool; on a ruled line it opens copy and paste. DayFlow saves by itself. × sends the window to the tray; click the tray icon to bring it back.

On a phone (browser) the view is by day or by section; typing uses the system keyboard. The panel includes **Ayuda** and **Acerca de…**.

To load a plan, switch to Week view, open the panel and choose “Adjuntar plan de la semana…”. Use a `.csv` or `.xlsx` with columns Monday–Sunday, important, this week, goals, birthdays and shopping. It replaces this week’s text and keeps marker strokes. The browser imports CSV; XLSX stays on the desktop app.

Ctrl+Z / Ctrl+Y in a line undoes the text. Outside a line they undo strokes and clearing. Ctrl+1 / Ctrl+2 switches Week or Month; Ctrl+← / Ctrl+→ moves the week or month; Ctrl+, opens the panel; Ctrl+I imports; Ctrl+S saves; F1 opens the guide; Escape closes. **Ayuda** in the panel reopens the short guide.

## Features

- **Weekly board** — seven columns + Important / goals / birthdays (special layouts for llamas & botanical)
- **Ruled lines and lists** — Enter moves down, Tab cycles days or checklist items, automatic wrap, autocapitalize (can be turned off); Ctrl+Z in a field undoes the text
- **Ten themes** — cats, cats 2, cacti, llamas, dogs, dogs 2, botanical, minimal, unicorn, gopher
- **Easter egg** — in About, “prefiero el almanaque de toda la vida” unlocks **El almanaque de la abuela**
- **Monthly almanac** — grid + free margin notes
- **Marker tools** — fibrón ink that runs down along a stroke, dry-erase board marker, gray pencil, cloth eraser; pin-able palette; retracing darkens only that part; optional cap-click sound; right-click erases by tool
- **CSV / XLSX import** — attach a week plan file (CSV in the browser)
- **Local only** — `~/.config/dayflow/`; saves on edit, hide and quit; tray + frameless window
- **Browser and Android** — the same board in the browser; phone layout is day or section, native keyboard and touch marker
- **Help and About** — usage guide, developer, Discord and GitHub

## Themes

| ID | Name | Layout |
|----|------|--------|
| `cats` | Cats | Standard (yellow labels, red footer) |
| `cats2` | Cats 2 | Standard (reference cats, yarn and large cat) |
| `cacti` | Cacti | Standard (pink band) |
| `llamas` | Llamas | Shopping (`DEBO COMPRAR!`) |
| `dogs` | Pichichos | Standard |
| `dogs2` | Pichichos 2 | Standard (reference dogs and speech bubble) |
| `botanical` | Botanical | Mon–Fri + Sat/Sun stacked |
| `minimal` | Minimal pastels | Clean standard |
| `unicorn` | Unicorn | Standard |
| `gopher` | Golang | Standard (nine cropped gophers + Go accents) |
| `grandma` | El almanaque de la abuela | Paper (easter egg; no writing) |

## Concept

Productivity apps sell dashboards. DayFlow sells the **fridge door**.

A large ruled poster (think 21×30 magnetic board): seven day columns, “importante”, goals, birthdays, shopping lists, soft themes, and a **fibrón** that feels a little imperfect on purpose. Glance once, know the week.

## Your data

| File | Purpose |
|------|---------|
| `~/.config/dayflow/settings.json` | Theme, sound, view, marker color, tool, autocapitalize, guide seen, window size, easter egg |
| `~/.config/dayflow/week-YYYY-Www.json` | Weekly board |
| `~/.config/dayflow/month-YYYY-MM.json` | Monthly almanac |

Windows and macOS use the same folder under the user home (`~/.config/dayflow/`).

## Changelog

All versions, changes and fixes: **[CHANGELOG.md](CHANGELOG.md)**. Spanish notes: [CHANGELOG-es.md](CHANGELOG-es.md).

## License

[MIT](LICENSE)

---

## For development

From here on: clone, build, git and roadmap. Everyday users do not need this.

### Stack

- **Go** — domain, JSON store, Wails bindings
- **Wails v2** — desktop shell + webview
- **React + TypeScript + Vite** — board and almanac UI

Ubuntu (Linux) first; Windows amd64/x86 and macOS scripts.

### Build requirements

- Go 1.22+
- Node.js / npm
- [Wails CLI](https://wails.io) (`go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0`)
- Ubuntu: `libwebkit2gtk-4.1-dev` (Makefile uses `-tags webkit2_41`)

```bash
make doctor   # go, wails, npm, webkit2gtk-4.1
```

### Build and run

```bash
git clone https://github.com/alanjmrt94/dayflow.git
cd dayflow
make doctor
make run          # frontend + binary (no Wails CLI sponsor footer)
make dev          # hot reload
```

UI-only mock (no Wails):

```bash
cd frontend && npm ci && npm run dev
```

Local packages:

```bash
make deb                              # dist/dayflow_<VERSION>-1_amd64.deb
./scripts/build-linux.sh
./scripts/build-appimage.sh
./scripts/build-windows.sh            # amd64 + 386 + NSIS installers
./scripts/build-macos.sh              # macOS only
```

`./scripts/build-windows.sh` Authenticode-signs the `.exe` files with the lab cert (`EMZ Apps`).

### Linux / Ubuntu (startup)

On Wayland, DayFlow uses XWayland (`GDK_BACKEND=x11`) for the frameless window. On hybrid Intel+NVIDIA PCs, Intel media-driver `DRM_IOCTL_VERSION` warnings are hidden by default: they are startup noise, not a board failure.

| Variable | Effect |
|----------|--------|
| `DAYFLOW_WAYLAND=1` | Force the Wayland backend |
| `DAYFLOW_X11=1` | Force X11 / XWayland |
| `DAYFLOW_GDK_BACKEND=x11\|wayland` | Choose the GDK backend |
| `DAYFLOW_VERBOSE=1` | Show the DRM warnings again |
| `DAYFLOW_WEBKIT_SAFE=1` | Workaround if the window is black, empty or flickering (`WEBKIT_DISABLE_DMABUF_RENDERER=1`) |

```bash
DAYFLOW_VERBOSE=1 dayflow
DAYFLOW_WEBKIT_SAFE=1 dayflow
```

### Versioning

SemVer **`vMAJOR.MINOR.PATCH`**. A new feature bumps MINOR and resets PATCH to 0; a bug, fix or improvement bumps PATCH. MAJOR only on request or a large redesign. This version is **v1.9.3**.

### Git

- Remote: [github.com/alanjmrt94/dayflow](https://github.com/alanjmrt94/dayflow)
- Commits: Conventional Commits (`feat`, `fix`, `chore`, `docs`, `refactor`, `test`)
- Tag / GitHub Release / PPA: only on explicit request
- CI: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

### Layout

```
DayFlow/
├── assets/                  # Project image and tray icon
├── build/                   # Wails icons / Windows NSIS (bin/ gitignored)
├── debian/                  # .deb / PPA (upload only on request)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app, display, trayicon
├── packaging/               # .desktop / AppStream / Flatpak / Snap / MSIX
├── scripts/                 # linux / windows / macos / appimage / icon
├── VERSION
├── main.go
└── Makefile
```

Entrypoint: root [`main.go`](main.go) (Wails `//go:embed`). See [`cmd/README.md`](cmd/README.md).

### Development

```bash
make tidy && make test && make build
```

- Identifiers: **English** · Product copy / [`README-es.md`](README-es.md): **Spanish**
- Packaging: `make deb` / [`scripts/`](scripts/)
- Tray: Linux/macOS embed `internal/trayicon/trayicon.png`; Windows embeds `trayicon.ico` (`systray` cannot load PNG). Regenerate with `python3 scripts/generate-icon.py`

### Roadmap

1. **1.9.2**: GitHub Actions pinned to SHAs. **1.9.1**: Windows CI compile fix. **1.9.0**: line ids, profiles, templates, export, month import, ICS, stickers, fridge mode and store recipes
2. Flatpak, Snap, AppImageHub and Microsoft Store recipes: no store submit yet
3. Real Mac smoke · Windows x86 smoke · SignPath when the project is accepted

## Donations

If this tool helps you, you can support the work here:

[https://cafecito.app/alanjmrt94](https://cafecito.app/alanjmrt94)
