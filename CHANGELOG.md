# Changelog

Spanish notes: [CHANGELOG-es.md](CHANGELOG-es.md).

DayFlow news and changes, newest version first.

## [1.9.3] — 2026-12-31

PPA packaging for arm64. Not published yet.

### Changed

- The PPA source includes the Go toolchain `linux-amd64` and `linux-arm64`; the builder picks by architecture.
- Local upload series: `jammy`, `noble`, `resolute`, `stonking`.
- Catalog descriptions default to English (desktop, AppStream, Snap, MSIX, Wails). Spanish stays in `Comment[es]` / `xml:lang="es"`.
- Release notes: English in `CHANGELOG.md`, Spanish in `CHANGELOG-es.md`.

## [1.9.2] — 2026-12-30

CI and docs improvement for the published release.

### Changed

- README: the latest GitHub Release points to the current version.
- CI: `setup-go`, `setup-node`, artifacts and `action-gh-release` pinned to SHA.

## [1.9.1] — 2026-12-30

Windows compile fix in CI.

### Fixed

- The Windows job runs `npm ci` in a subshell and then `make frontend` from the repo root.
- UI language on Windows uses `GetUserPreferredUILanguages`; `GetUserDefaultUILanguage` is not in `golang.org/x/sys`.

## [1.9.0] — 2026-12-30

Household planning and store hygiene.

### Added

- Each line has an id; it can be dragged to another day.
- Week templates and CSV/XLSX export (inverse of import).
- Import month plan and ICS; fetch a published https calendar.
- Multiple local households; the panel picks and creates profiles.
- Birthdays with a date are archived and return every year; check per year.
- Local stickers and fridge mode (soft fullscreen).
- Reference crops for cats, dogs and botanical leaves.
- Flatpak, Snap, AppImageHub and MSIX recipes, unpublished.

### Changed

- JSON store in `0600`, unique tmp, honors `XDG_CONFIG_HOME`.
- `openExternal` only opens `https://`.
- Windows signing uses TSA `https://timestamp.digicert.com`.
- Makefile and docs pin `wails@v2.16.0` and `npm ci`.
- A `v*` tag fails in CI if the Authenticode PFX is missing (does not publish unsigned `.exe`).
- CI: checkout pinned to SHA.
- Marker click changes tone with the theme.
- Undo also groups board text.

## [1.8.6] — 2026-12-28

Unpublished. CI with least privilege.

### Changed

- Workflow: `permissions: contents: read` and checkout with `persist-credentials: false`.

## [1.8.5] — 2026-12-28

Unpublished. PPA series `stonking`.

### Changed

- PPA upload series: add `stonking`.

## [1.8.4] — 2026-12-28

Unpublished. Packaging download hashes.

### Changed

- `appimagetool` and the WebView2 bootstrapper are checked against a pinned SHA256.

## [1.8.3] — 2026-12-28

Unpublished. Tighter Windows signing.

### Changed

- The PFX password goes to a mode-600 temp file (`osslsigncode -readpass`).
- `sign-windows.sh` does not assume `~/Projects/...`; `SHARED_KEYS` or `AUTHENTICODE_*` is required.

## [1.8.2] — 2026-12-28

Unpublished. CI PFX with restrictive permissions.

### Changed

- The Windows job writes the PFX with `umask 077`, `chmod 600` and deletes it on exit.

## [1.8.1] — 2026-12-28

Unpublished. Week import no longer exposes the raw path over Wails.

### Changed

- `ImportWeekFromFile` is no longer exported; the UI uses `ImportWeekDialog`.

## [1.8.0] — 2026-12-28

Unpublished. Bilingual UI.

### Added

- UI language `auto|es|en` (menu, tray and texts). Default `auto` (OS locale; if not ES/EN → English).

## [1.7.10] — 2026-12-28

Unpublished. Week and month IDs are validated before touching disk.

### Fixed

- Week and month IDs are validated (`YYYY-Www` / `YYYY-MM`) before building store paths.
- CI does not inject Authenticode secrets in `pull_request` jobs.

### Changed

- The PPA multi-series helper stays local; CI runs the docs sanitizer.

## [1.7.9] — 2026-12-27

While drawing, the bar contracts the same way as while typing.

### Changed

- With marker, highlighter, pencil or eraser active, the menu bar contracts horizontally and stays 50% transparent. Approaching with the mouse enlarges it and shows it fully.

## [1.7.8] — 2026-12-27

Unpublished. While typing, the bar contracts horizontally and stays at 50%.

### Fixed

- While typing, the menu bar contracts horizontally until it takes little space and stays 50% transparent. Approaching with the mouse enlarges it and shows it fully.

## [1.7.7] — 2026-12-27

Unpublished. About shows the app version.

### Added

- The **About…** dialog shows the current DayFlow version.

## [1.7.6] — 2026-12-27

Unpublished. While typing, the bar shrinks and does not return to opaque.

### Fixed

- When typing on a line, the bar contracts and stays 50% transparent. Tab no longer makes it opaque. Approaching with the mouse enlarges it again.

## [1.7.5] — 2026-12-27

Unpublished. While typing, the menu bar contracts and enlarges when the mouse approaches.

### Changed

- While typing on a line, the menu bar minimizes with a contract animation. Approaching with the mouse restores its size.

## [1.7.4] — 2026-12-27

Unpublished. The menu bar does stay at 50% at rest.

### Fixed

- Moving the mouse over the board or leaving a button focused no longer keeps the bar opaque. After a few seconds or when the mouse leaves, it is 50% transparent.

## [1.7.3] — 2026-12-27

Unpublished. The menu bar at rest stays at 50% opacity.

### Changed

- After a few seconds or when the mouse unfocuses, the menu bar is 50% transparent and still usable. Hovering or focusing it returns it to opaque.

## [1.7.2] — 2026-12-27

Unpublished. The menu stays visible on grandma’s almanac.

### Fixed

- On **Grandma’s almanac** the menu does not hide and stays above the paper, so the theme can be changed and the app closed.

## [1.7.1] — 2026-12-27

Unpublished. Fixes for startup, save, drawing and grandma’s almanac.

### Fixed

- If the initial load fails, DayFlow shows the error instead of staying on “Loading…”. Week and month load before marking the app ready.
- Changing week or month no longer leaves the id ahead if reading the plan fails.
- If saving settings fails, the screen returns to the previous theme and values.
- In the browser, an incomplete week or month in `localStorage` is filled the same way as on desktop.
- Right-click does not overwrite a stroke that is still being drawn. With Eraser, right-click uses the same cloth as left-click.
- The grandma theme blocks import, clear, undo and changing week or month. The paper month and year are recalculated if the app stays open. If the easter egg is off, the hidden theme is not saved.
- The tray waits up to 1.5 s for the frontend flush when hiding or quitting.

## [1.7.0] — 2026-12-27

Unpublished. Right-click to erase according to the tool.

### Added

- Right-click on the board erases the stroke that is touched. The marker inverts the white tip, the pencil uses an eraser and the highlighter erases larger. On an editable line it opens the copy / paste menu.

## [1.6.0] — 2026-12-27

Unpublished. Grandma’s almanac easter egg.

### Added

- In **About…**, the checkbox “I prefer the lifelong almanac” enables the **Grandma’s almanac** theme.
- That theme shows a paper almanac at 50% of the window, with the year up to date (in December, the next year) and does not allow typing: grandma knitting appears with the pencil-and-paper notice.

## [1.5.0] — 2026-12-27

Unpublished. Browser pack next to the desktop app, Android view by day or section, Help / About menu, and CSV import in the browser. The marker darkens only the stretch that is retraced.

### Added

- Browser pack: the same board in the browser; the desktop app keeps tray and native dialogs. In the browser, data stays in `localStorage`.
- Week import in the browser: `.csv` picker. `.xlsx` remains in the native desktop dialog.
- Android / mobile view (browser or small viewport only): day or section, system keyboard, touch marker and full-width menu. The Wails desktop layout does not change.
- **Help** and **About…** menu: README icon, developer, GitHub and Discord.

### Fixed

- The marker no longer treats a new stroke (the bar of the A) as if the whole outline had been retraced.
- Retracing the same place darkens only that part (`strengths[]` per point).
- The marker blot asks for 320 ms still (previously 160 ms).

## [1.4.1] — 2026-12-27

Unpublished. On Linux, Intel driver DRM notices are hidden on hybrid PCs; there is a WebKit workaround for Ubuntu.

### Improved

- Linux startup: `DRM_IOCTL_VERSION, unsupported drm device…` lines from the Intel media driver are silenced by default. `DAYFLOW_VERBOSE=1` shows them again.
- Ubuntu workaround: `DAYFLOW_WEBKIT_SAFE=1` disables WebKit’s DMA-BUF renderer (black, empty or flickering window).
- Documentation: `DAYFLOW_*` variables in the README and technical detail in `.cursor/docs/display.md`.

## [1.4.0] — 2026-12-27

Unpublished. Marker with per-stretch ink, whiteboard highlighter, gray pencil, cloth-style eraser, pinnable palette and stroke visible while writing.

### Added

- **Highlighter** tool: whiteboard black, thickness with ~20% difference by speed, easier to erase.
- Marker palette: wheel / picker; red, blue and green are customizable and stay pinned; black is fixed.
- Distinct cursors per tool.

### Fixed

- The stroke is visible while writing, not only on release.
- Marker ink no longer lightens what is already written: it spends on the next stretch. Fast empties sooner; slow keeps color. Resting leaves a blot; passing over a stroke darkens it. Releasing and resting again returns ink to 100%.
- With the menu open, a click outside or on the board closes it and starts drawing.
- The pencil stays dark gray, without the marker palette.

## [1.3.3] — 2026-12-27

Unpublished. The frontend has no `npm audit` or install-scripts notices. CI attaches Ubuntu and Windows binaries to the GitHub Release.

### Added

- CI: on a `v*` tag the GitHub Release attaches the Linux amd64 binary, the `.deb`, the AppImage and the Windows amd64 and x86 `.exe` / installers.
- Authenticode signing in CI if the `AUTHENTICODE_PFX_BASE64` and `AUTHENTICODE_PFX_PASSWORD` secrets exist. Without those secrets, CI produces unsigned Windows; the local build still requires the lab certificate.

### Security

- Vite 7.3.8 (dev server) and `semver` 6.3.2, with overrides in `frontend/package.json`.
- `allowScripts` approves the `esbuild@0.28.2` postinstall (platform binary).

## [1.3.2] — 2026-12-27

Unpublished. `./scripts/build-windows.sh` always signs the `.exe` files and installers; if the certificate or `osslsigncode` is missing, the build fails.

### Security

- Lab Authenticode signing (`EMZ Apps`) required when producing Windows. Still not a public CA: SmartScreen on other PCs may warn until SignPath.

## [1.3.1] — 2026-12-27

Unpublished. Keyboard shortcuts, basic accessibility, a lighter board while typing and drawing, and a Windows tray icon.

### Added

- Shortcuts: Ctrl+1/2 view, Ctrl+←/→ week or month, Ctrl+, panel, Ctrl+I import, Ctrl+S save, F1 guide, Escape closes guide/panel/marker.
- CI: regenerates and compares Wails bindings (`./scripts/check-bindings.sh`).

### Improved

- The panel is shown when using Tab or focusing a control; visible focus ring.
- Startup: load the visible view first, then the other.
- Typing: does not re-clone the seven days if the line did not grow; cheaper wrap if the input does not overflow.
- Marker: layer of finished strokes; the active stroke is redrawn on `requestAnimationFrame`.
- CSV import: only looks at the first block to detect `,` or `;`; 8 MiB cap.
- Size: `frontend/dist` 344 KiB (no sourcemaps); Linux binary still 15 MiB.

### Fixed

- Windows tray: the icon is `.ico`. `systray` does not load PNG with `LoadImage(IMAGE_ICON)` and the notice was `unable to set icon`.

### Security

- Lab Authenticode signing (`EMZ Apps`) of Windows `.exe` files and installers, until SignPath. Not a public CA: SmartScreen on other PCs may still warn.

## [1.3.0] — 2026-12-27

Unpublished. AppImage, 32-bit Windows and macOS scripts. The `.deb` already installed correctly; the target PPA is `ubuntu-tools` (upload only on request).

### Added

- Linux AppImage (`./scripts/build-appimage.sh`); the runtime remains system WebKitGTK 4.1.
- CI: `.deb` and AppImage artifacts on PR/push; on a `v*` tag they are attached to the GitHub Release.
- Windows x86 (`386`): `dayflow-386.exe` and installer `dayflow-386-installer.exe`.
- macOS scripts (`./scripts/build-macos.sh`): `.app` and `.dmg` on a Mac; Wails does not cross-compile Darwin from Linux.
- PPA series `jammy` / `noble` / `resolute` (`make ppa-series`; `dput` only on request).
- Install docs via PPA `ppa:alanjmrt94/ubuntu-tools`.

### Improved

- Windows installer: if WebView2 is already present, the bootstrapper does not run. The delay seen in Wine is that download/setup; `/SkipWebView2` skips it.
- The uninstaller no longer tries to delete user data.

## [1.2.2] — 2026-12-27

Unpublished. The Windows installer opens without admin, lets the user choose user or system, and speaks Spanish and English.

### Improved

- NSIS installer: by default installs for the user only; Program Files can be chosen (asks for administrator at that moment).
- The wizard offers Spanish and English.
- Windows metadata: company EMZ Apps, product DayFlow, version aligned to `VERSION`, copyright 2026 alanjmrt94.

## [1.2.1] — 2026-12-27

Unpublished. The icon tongue is cut by the smile curve.

### Fixed

- On the icon, the tongue is no longer fully visible: the smile line splits it where it crosses.

## [1.2.0] — 2026-12-27

First-use guide, import help and visible shortcuts.

### Added

- “How to use” guide: first use, CSV/XLSX import and shortcuts; can be reopened from the panel.
- Tooltips on list checkboxes, empty lines and the tray icon.

## [1.1.4] — 2026-12-27

Unpublished. Includes local work after `v1.0.0`.

### Fixed

- Persistence on close, hide or Ctrl+C: flush the plan before quitting.
- Extra lines are no longer trimmed when reloading the week, the month or an import.
- Ctrl+Z / Ctrl+Y no longer override native undo while typing on a line.
- An old `settings.json` without `autoCapitalize` loads the default ON (test).
- `.xlsx` import covered by a test (previously CSV only).

### Added

- Enter, Tab, wrap and autocapitalize on lines and on goals, shopping and “don’t forget”.
- On shopping (12 fixed items) Enter on the last of each column does not add rows.
- Spanish tooltips on the panel (tools, views, theme, sound, autocap).
- App icon: weekly board and puppy, with the DayFlow palette.
- Artistic project image in the READMEs (`assets/dayflow.png`).

## [1.0.0] — 2026-11-28

First public version of the digital fridge almanac.

### Added

- Weekly board (standard / shopping / botanical layouts) and monthly almanac.
- Eight visual themes (cats, cacti, llamas, dogs, botanical, minimal, unicorn, gopher).
- Marker / pencil / eraser, optional cap sound, system tray.
- Local JSON persistence in `~/.config/dayflow/` (no account or cloud).
- Weekly plan import from `.csv` / `.xlsx`.
- Local `.deb` packaging (`make deb`) and Linux / Windows (NSIS) scripts.
- Minimal CI: `go test` + frontend TypeScript check.

### Notes

- Undo/redo covers strokes and “clear”; text uses the field undo.
- Plan import requires the desktop app (not the Vite mock in the browser).
- PPA / Windows installer publication: scripts ready; upload on request.

---

## Versioning (development)

Keep a Changelog format + SemVer `vMAJOR.MINOR.PATCH` (tags `v1.x.y`).

From **v1.0.0**:
- New feature → `MINOR + 1` and `PATCH = 0`
- Bug, fix or improvement → `PATCH + 1`
- After publishing, patches keep incrementing; a later feature raises MINOR and resets PATCH
- MAJOR only on request or after a large refactor / redesign

Count from `v1.0.0`: edit feature → undo/import/tooltips/icon patch → guide and help feature (`v1.2.0`) → icon tongue fix (`v1.2.1`) → Windows installer with scope and languages (`1.2.2`) → AppImage, Windows x86 and macOS scripts (`1.3.0`) → shortcuts, accessibility and performance (`1.3.1`) → required Windows signing when building (`1.3.2`) → npm audit and allowScripts (`1.3.3`) → board tools and palette (`1.4.0`) → cleaner Linux startup (`1.4.1`) → browser pack, Android, Help / About = **1.5.0** → grandma’s almanac easter egg = **1.6.0** → right-click to erase = **1.7.0** → startup, save and drawing fixes = **1.7.1** → menu visible on grandma’s almanac = **1.7.2** → menu bar at 50% at rest = **1.7.3** → the bar does dim at rest = **1.7.4** → the bar contracts while typing = **1.7.5** → while typing the bar shrinks and does not return to opaque = **1.7.6** → About shows the version = **1.7.7** → while typing the bar contracts horizontally and stays at 50% = **1.7.8** → while drawing the bar contracts the same way = **1.7.9** → validate week/month IDs and Authenticode CI = **1.7.10** → ES/EN UI = **1.8.0** → import via dialog = **1.8.1** → CI PFX = **1.8.2** → Windows signing = **1.8.3** → download hashes = **1.8.4** → stonking = **1.8.5** → CI permissions = **1.8.6** → household planning = **1.9.0** → Windows compile in CI = **1.9.1**.
