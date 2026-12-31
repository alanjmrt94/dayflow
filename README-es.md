<p align="center">
  <img src="assets/dayflow.png" alt="DayFlow" width="220" height="220">
</p>

# DayFlow

**v1.9.3** · Open source · [English](README.md) · [Novedades](CHANGELOG-es.md) · [Descargas](https://github.com/alanjmrt94/dayflow/releases)  
por [alanjmrt94](https://github.com/alanjmrt94) · Launchpad: [~alanjmrt94](https://launchpad.net/~alanjmrt94) · PPA: [ubuntu-tools](https://launchpad.net/~alanjmrt94/+archive/ubuntu/ubuntu-tools) · Licencia [MIT](LICENSE)

El **almanaque digital de heladera**: la pizarra familiar de la puerta del refrigerador — semanas con tema, el mes de un vistazo, notas al margen y trazo de fibrón.

Sin cuenta. Sin nube. Los datos quedan en tu equipo.

La UI trae español e inglés. El idioma por defecto es **Auto (sistema)**. Se cambia en el menú, o se deja en auto para seguir el locale del SO.

## Novedades

La última versión de trabajo es **1.9.3**. Resumen:

- El source del PPA incluye Go para amd64 y arm64, para que Launchpad pueda construir las dos arquitecturas
- Las descripciones de catálogo quedan en inglés por defecto, con complemento en español en el desktop y AppStream
- Las acciones de GitHub en CI quedan pineadas a SHA
- El CI de Windows vuelve a compilar: frontend desde la raíz e idioma de UI con `x/sys`
- Renglones con id, arrastre entre días, plantillas, exportar semana, importar mes e ICS
- Varios hogares locales; cumpleaños con fecha que vuelven cada año
- Stickers locales y modo heladera
- Store en modo 0600, `XDG_CONFIG_HOME` y enlaces externos solo `https`
- UI en español e inglés, con Auto según el locale del SO
- El import de semana desde la UI pasa por el diálogo de archivo; el helper de ruta ya no se exporta
- El CI escribe el PFX Authenticode con umask 077, modo 600, y lo borra al terminar
- La firma Windows deja la contraseña del PFX en un temporal modo 600 y no asume rutas del home
- Las descargas de AppImage y WebView2 se contrastan con un SHA256 pineado
- Las series de upload del PPA incluyen `stonking`
- El CI usa `permissions: contents: read` y checkout sin credenciales persistidas
- Los IDs de semana y mes se validan (`YYYY-Www` / `YYYY-MM`) antes de armar la ruta del store
- El CI de pull request ya no recibe secretos Authenticode
- Al escribir o dibujar, la barra de menú se contrae a lo ancho, sigue al 50% y al acercar el mouse se ve completa
- Acerca de… muestra la versión de la app
- Al escribir, la barra de menú se contrae y no vuelve a opaca; al acercar el mouse se agranda
- La barra de menú en reposo queda al 50% transparente y sigue usable
- En el almanaque de la abuela el menú no se oculta, para poder salir
- Correcciones de arranque, guardado, navegación de semana/mes y click derecho
- Click derecho borra según la herramienta; sobre un renglón abre copiar / pegar
- Easter egg: el almanaque de papel de la abuela, detrás de un checkbox en Acerca de…
- Misma pizarra en el navegador y en el escritorio
- En el teléfono: vista por día o por sección, teclado del sistema y fibrón táctil
- Menú **Ayuda** y **Acerca de…**
- El fibrón oscurece solo el tramo que volvés a remarcar

El detalle de cada versión está en el [changelog](CHANGELOG-es.md).

La última publicada en GitHub es **v1.9.2**.

## Descargar e instalar

Bajá los archivos desde **[GitHub Releases](https://github.com/alanjmrt94/dayflow/releases)**.

### Ubuntu / Linux

**`.deb`** (recomendado):

```bash
sudo apt install ./dayflow_*_amd64.deb
```

También podés usar el PPA, cuando el paquete esté publicado ahí:

```bash
sudo add-apt-repository ppa:alanjmrt94/ubuntu-tools
sudo apt update
sudo apt install dayflow
```

Series del PPA: jammy (22.04), noble (24.04), resolute (26.04), stonking (26.10).

**AppImage** (hace falta `libwebkit2gtk-4.1-0` y `libgtk-3-0`):

```bash
chmod +x DayFlow-*-x86_64.AppImage
./DayFlow-*-x86_64.AppImage
```

Si la ventana sale negra, vacía o parpadea:

```bash
DAYFLOW_WEBKIT_SAFE=1 dayflow
```

### Windows

- 64 bits: `dayflow-amd64-installer.exe`
- 32 bits: `dayflow-386-installer.exe`

También están los `.exe` sueltos si no querés el instalador.

### macOS

Cuando haya build publicado, abrí el `.dmg` o la app. El script de empaquetado corre en una Mac.

## Cómo se usa

Escribí en cualquier renglón. Enter baja de línea y Tab pasa al día o al ítem siguiente. El fibrón se prende con ON, arriba a la derecha. Si volvés a pasar por el mismo trazo, solo se oscurece esa parte. El click derecho borra lo que tocás, según la herramienta; sobre un renglón abre copiar y pegar. DayFlow guarda solo. La × manda la ventana a la bandeja; un clic en el icono la vuelve a abrir.

En el teléfono (navegador) la vista es por día o por sección; el teclado es el del sistema. En el panel están **Ayuda** y **Acerca de…**.

Para cargar un plan, pasá a vista Semana, abrí el panel y tocá «Adjuntar plan de la semana…». Sirve un `.csv` o `.xlsx` con columnas lunes a domingo, importante, de esta semana, metas, cumpleaños y compras. Pisa el texto de esta semana y deja los trazos. En el navegador se importa CSV; el XLSX queda para la app de escritorio.

Ctrl+Z / Ctrl+Y en un renglón deshace el texto. Fuera del renglón, deshacen trazos y limpiar. Ctrl+1 / Ctrl+2 cambia Semana o Mes; Ctrl+← / Ctrl+→ mueve la semana o el mes; Ctrl+, abre el panel; Ctrl+I importa; Ctrl+S guarda; F1 abre la guía; Escape cierra. En el panel, **Ayuda** vuelve a abrir esta guía.

## Características

- **Pizarra semanal** — siete columnas + Importante / metas / cumpleaños (layouts llamas y botánico)
- **Renglones y listas** — Enter baja de línea, Tab cambia de día o de ítem, wrap automático, autocapitalizar (se puede apagar); Ctrl+Z en el campo deshace el texto
- **Diez temas** — gatos, gatos 2, cactus, llamas, pichichos, pichichos 2, botánico, minimal, unicornio, gopher
- **Easter egg** — en Acerca de…, «prefiero el almanaque de toda la vida» habilita **El almanaque de la abuela**
- **Almanaque mensual** — grilla + notas sueltas en el margen
- **Fibrón, marcador, lápiz y borrador** — tinta que se gasta en el trazo, marcador de pizarra, lápiz gris, paño para borrar; paleta pineable; remarcar oscurece solo esa parte; sonido de tapita opcional; click derecho borra según la herramienta
- **Import CSV / XLSX** — adjuntar el plan de la semana (en el navegador: CSV)
- **Solo local** — `~/.config/dayflow/`; se guarda al escribir, ocultar o salir; bandeja + ventana frameless
- **Navegador y Android** — la misma pizarra en el browser; en el teléfono vista por día o sección, teclado nativo y fibrón táctil
- **Ayuda y Acerca de** — guía de uso, desarrollador, Discord y GitHub

## Temas

| ID | Nombre | Layout |
|----|--------|--------|
| `cats` | Gatos | Estándar (etiquetas amarillas, pie rojo) |
| `cats2` | Gatos 2 | Estándar (gatitos de referencia, ovillo y gato grande) |
| `cacti` | Cactus | Estándar (banda rosa) |
| `llamas` | Llamas | Compras (`DEBO COMPRAR!`) |
| `dogs` | Pichichos | Estándar |
| `dogs2` | Pichichos 2 | Estándar (perritos de referencia y burbuja) |
| `botanical` | Botánico | Lun–Vie + Sáb/Dom apilados |
| `minimal` | Minimal pasteles | Estándar limpio |
| `unicorn` | Unicornio | Estándar |
| `gopher` | Golang | Estándar (nueve gophers recortados + acentos Go) |
| `grandma` | El almanaque de la abuela | Papel (easter egg; no se escribe) |

## Concepto

Las apps de productividad venden tableros. DayFlow vende la **puerta de heladera**.

Un cartel grande con cuadraditos (papel mate / pizarra magnética 21×30): siete columnas de días, “importante”, metas, cumpleaños, compras, temas suaves y un **fibrón** un poco imperfecto a propósito. Una mirada y sabés la semana.

## Tus datos

| Archivo | Uso |
|---------|-----|
| `~/.config/dayflow/settings.json` | Tema, sonido, vista, color de fibrón, herramienta, autocapitalizar, guía vista, tamaño de ventana, easter egg |
| `~/.config/dayflow/week-YYYY-Www.json` | Pizarra semanal |
| `~/.config/dayflow/month-YYYY-MM.json` | Almanaque mensual |

En Windows y macOS se usa la misma carpeta bajo el usuario (`~/.config/dayflow/`).

## Changelog

Todas las versiones, cambios y correcciones: **[CHANGELOG-es.md](CHANGELOG-es.md)**. Inglés: [CHANGELOG.md](CHANGELOG.md).

## Licencia

[MIT](LICENSE)

---

## Para desarrollo

A partir de acá: clonar, compilar, git y roadmap. El usuario común no necesita esto.

### Stack

- **Go** — dominio, store JSON, bindings Wails
- **Wails v2** — shell de escritorio + webview
- **React + TypeScript + Vite** — UI de pizarra y almanaque

Ubuntu (Linux) primero; Windows amd64/x86 y scripts macOS.

### Requisitos para compilar

- Go 1.22+
- Node.js / npm
- [Wails CLI](https://wails.io) (`go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0`)
- Ubuntu: `libwebkit2gtk-4.1-dev` (Makefile usa `-tags webkit2_41`)

```bash
make doctor   # go, wails, npm, webkit2gtk-4.1
```

### Compilar y correr

```bash
git clone https://github.com/alanjmrt94/dayflow.git
cd dayflow
make doctor
make run          # frontend + binario (sin footer sponsor del CLI Wails)
make dev          # recarga en caliente
```

Solo UI (mock sin Wails):

```bash
cd frontend && npm ci && npm run dev
```

Paquetes locales:

```bash
make deb                              # dist/dayflow_<VERSION>-1_amd64.deb
./scripts/build-linux.sh
./scripts/build-appimage.sh
./scripts/build-windows.sh            # amd64 + 386 + instaladores NSIS
./scripts/build-macos.sh              # solo en macOS
```

`./scripts/build-windows.sh` firma los `.exe` con Authenticode lab (`EMZ Apps`).

### Linux / Ubuntu (arranque)

En Wayland, DayFlow usa XWayland (`GDK_BACKEND=x11`) para la ventana frameless. En PCs híbridas Intel+NVIDIA se ocultan por defecto los avisos `DRM_IOCTL_VERSION` del driver de medios Intel: son ruido de arranque, no un fallo de la pizarra.

| Variable | Efecto |
|----------|--------|
| `DAYFLOW_WAYLAND=1` | Fuerza backend Wayland |
| `DAYFLOW_X11=1` | Fuerza X11 / XWayland |
| `DAYFLOW_GDK_BACKEND=x11\|wayland` | Elige el backend GDK |
| `DAYFLOW_VERBOSE=1` | Muestra otra vez los avisos DRM |
| `DAYFLOW_WEBKIT_SAFE=1` | Workaround si la ventana sale negra, vacía o parpadea (`WEBKIT_DISABLE_DMABUF_RENDERER=1`) |

```bash
DAYFLOW_VERBOSE=1 dayflow
DAYFLOW_WEBKIT_SAFE=1 dayflow
```

### Versionado

SemVer **`vMAJOR.MINOR.PATCH`**. Feature nueva sube MINOR y pone PATCH en 0; bug, corrección o mejora sube PATCH. MAJOR solo a pedido o rediseño grande. Esta versión es **v1.9.3**.

### Git

- Remoto: [github.com/alanjmrt94/dayflow](https://github.com/alanjmrt94/dayflow)
- Commits: Conventional Commits (`feat`, `fix`, `chore`, `docs`, `refactor`, `test`)
- Tag / GitHub Release / PPA: solo con pedido explícito
- CI: [`.github/workflows/ci.yml`](.github/workflows/ci.yml)

### Estructura

```
DayFlow/
├── assets/                  # Imagen del proyecto y bandeja
├── build/                   # Iconos Wails / NSIS (bin/ ignorado)
├── debian/                  # .deb / PPA (upload solo con pedido)
├── frontend/                # React + Vite + TypeScript
├── internal/                # domain, store, themes, import/excel, app, display, trayicon
├── packaging/               # .desktop / AppStream / Flatpak / Snap / MSIX
├── scripts/                 # linux / windows / macos / appimage / icono
├── VERSION
├── main.go
└── Makefile
```

Entrypoint: [`main.go`](main.go) en la raíz. Ver [`cmd/README.md`](cmd/README.md).

### Desarrollo

```bash
make tidy && make test && make build
```

- Identificadores: **inglés** · UI / este README: **español**
- Empaquetado: `make deb` / [`scripts/`](scripts/)
- Bandeja: Linux/macOS embeben `internal/trayicon/trayicon.png`; Windows embebe `trayicon.ico` (`systray` no carga PNG). Regenerar: `python3 scripts/generate-icon.py`

### Roadmap

1. **1.9.2**: acciones de GitHub pineadas a SHA. **1.9.1**: arreglo del compile Windows en CI. **1.9.0**: ítems con id, perfiles, plantillas, export, mes, ICS, stickers, modo heladera y recetas de tiendas
2. Recetas Flatpak, Snap, AppImageHub y Microsoft Store: sin submit a las tiendas
3. Smoke macOS en Mac real · smoke Windows x86 · SignPath cuando acepten el proyecto

## Donaciones

Si esta herramienta te sirve, podés apoyar el trabajo acá:

[https://cafecito.app/alanjmrt94](https://cafecito.app/alanjmrt94)
