<p align="center">
  <img src="assets/dayflow.png" alt="DayFlow" width="220" height="220">
</p>

# DayFlow

**v1.3.3** · Open source · [English](README.md) · [CI](.github/workflows/ci.yml) · [Changelog](CHANGELOG.md) · [PPA ubuntu-tools](https://launchpad.net/~alanjmrt94/+archive/ubuntu/ubuntu-tools)  
por [alanjmrt94](https://github.com/alanjmrt94) · Licencia [MIT](LICENSE)

El **almanaque digital de heladera**: la pizarra familiar de la puerta del refrigerador — semanas con tema, el mes de un vistazo, notas al margen y trazo de fibrón — ahora en el escritorio.

Ubuntu (Linux) primero; Windows amd64/x86 y scripts macOS. **Go** + **Wails v2** + **React / Vite**. Sin cuenta. Sin nube. Solo JSON en `~/.config/dayflow/`.

## Concepto

Las apps de productividad venden tableros. DayFlow vende la **puerta de heladera**.

Un cartel grande con cuadraditos (papel mate / pizarra magnética 21×30): siete columnas de días, “importante”, metas, cumpleaños, compras, temas suaves y un **fibrón** un poco imperfecto a propósito. Una mirada y sabés la semana.

## Características

- **Pizarra semanal** — siete columnas + Importante / metas / cumpleaños (layouts llamas y botánico)
- **Renglones y listas** — Enter baja de línea, Tab cambia de día o de ítem, wrap automático, autocapitalizar (se puede apagar); Ctrl+Z en el campo deshace el texto
- **Ocho temas** — gatos, cactus, llamas, pichichos, botánico, minimal, unicornio, gopher
- **Almanaque mensual** — grilla + notas sueltas en el margen
- **Fibrón** — trazo grueso, modo gastado, sonido de tapita opcional
- **Import CSV / XLSX** — adjuntar el plan de la semana (app de escritorio)
- **Solo local** — `~/.config/dayflow/`; se guarda al escribir, ocultar o salir; bandeja + ventana frameless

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
- [x] Persistencia al cerrar · Enter/Tab/wrap/autocap en renglones y listas
- [x] Scripts `.deb` / AppImage / NSIS amd64+x86 / macOS · CI con binarios de Ubuntu y Windows en el Release
- [x] Icono de app e imagen de proyecto
- [x] Guía de primer uso, ayuda de import y atajos visibles
- [x] `.deb` instalado en Ubuntu · PPA destino `ubuntu-tools` (upload bajo pedido)
- [x] Atajos ampliados, accesibilidad básica y pizarra más liviana
- [x] Firma Authenticode lab de los `.exe` Windows al generar
- [ ] Pulido de arte · smoke macOS en Mac real · SignPath
- [ ] Browser pack (evolución C)

Versionado: SemVer **`vMAJOR.MINOR.PATCH`**. Feature nueva sube MINOR y pone PATCH en 0; bug, corrección o mejora sube PATCH. MAJOR solo a pedido o rediseño grande. Esta versión es **v1.3.3**.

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

### Instalar en Ubuntu

`.deb` local:

```bash
sudo apt install ./dist/dayflow_*_amd64.deb
```

PPA (cuando esté publicado; el upload sigue bajo pedido):

```bash
sudo add-apt-repository ppa:alanjmrt94/ubuntu-tools
sudo apt update
sudo apt install dayflow
```

Series del PPA: jammy (22.04), noble (24.04), resolute (26.04). DayFlow es multi-OS y no entra al repo paraguas; el `.deb` usa el mismo PPA que kps.

AppImage (necesita `libwebkit2gtk-4.1-0` y `libgtk-3-0`):

```bash
chmod +x DayFlow-*-x86_64.AppImage
./DayFlow-*-x86_64.AppImage
```

Windows: `dayflow-amd64-installer.exe` (64-bit) o `dayflow-386-installer.exe` (x86). `./scripts/build-windows.sh` firma los `.exe` con Authenticode lab (`EMZ Apps`). macOS: `./scripts/build-macos.sh` en una Mac.

## Cómo se usa

Escribí en cualquier renglón. Enter baja de línea y Tab pasa al día o al ítem siguiente. El fibrón se prende con ON, arriba a la derecha. DayFlow guarda solo. La × manda la ventana a la bandeja; un clic en el icono la vuelve a abrir.

Para cargar un plan, pasá a vista Semana, abrí el panel y tocá «Adjuntar plan de la semana…». Sirve un `.csv` o `.xlsx` con columnas lunes a domingo, importante, de esta semana, metas, cumpleaños y compras. Pisa el texto de esta semana y deja los trazos. El import corre solo en la app de escritorio.

Ctrl+Z / Ctrl+Y en un renglón deshace el texto. Fuera del renglón, deshacen trazos y limpiar. Ctrl+1 / Ctrl+2 cambia Semana o Mes; Ctrl+← / Ctrl+→ mueve la semana o el mes; Ctrl+, abre el panel; Ctrl+I importa; Ctrl+S guarda; F1 abre la guía; Escape cierra. En el panel, «Cómo se usa» vuelve a abrir esta guía.

Solo UI (mock sin Wails):

```bash
cd frontend && npm install && npm run dev
```

### Configuración

| Archivo | Uso |
|---------|-----|
| `~/.config/dayflow/settings.json` | Tema, sonido, vista, color de fibrón, autocapitalizar, guía vista, tamaño de ventana |
| `~/.config/dayflow/week-YYYY-Www.json` | Pizarra semanal |
| `~/.config/dayflow/month-YYYY-MM.json` | Almanaque mensual |

Entrypoint: [`main.go`](main.go) en la raíz. Ver [`cmd/README.md`](cmd/README.md).

## Estructura

```
DayFlow/
├── assets/                  # Imagen del proyecto y bandeja
├── build/                   # Iconos Wails / NSIS (bin/ ignorado)
├── debian/                  # .deb / PPA (upload solo con pedido)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app, trayicon
├── packaging/               # .desktop / AppStream AppImage
├── scripts/                 # linux / windows / macos / appimage / icono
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
- Bandeja: Linux/macOS embeben `internal/trayicon/trayicon.png`; Windows embebe `trayicon.ico` (`systray` no carga PNG). Regenerar: `python3 scripts/generate-icon.py`

## Roadmap

1. Pulido de arte / detalle Gopher  
2. PPA `ubuntu-tools`: upload solo bajo pedido (`make ppa-series` / `dput`)  
3. Smoke macOS en Mac real · SignPath cuando acepten el proyecto  
4. Browser pack  

Notas: deshacer = solo trazos / limpiar; import CSV/XLSX = app de escritorio (no el mock Vite).

## Licencia

[MIT](LICENSE)
