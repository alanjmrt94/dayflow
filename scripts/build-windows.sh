#!/usr/bin/env bash
# Compila DayFlow para Windows (amd64 y 386) con instalador NSIS.
#
# Requisitos típicos en Linux (cross-compile):
#   - wails CLI
#   - gcc-mingw-w64-x86-64 y gcc-mingw-w64-i686
#   - nsis
#
# Wails genera NSIS solo para amd64/arm64. El instalador 386 lo arma este script
# con build/windows/installer/project.nsi.
#
# Uso:
#   ./scripts/build-windows.sh              # amd64 + 386
#   WINDOWS_ARCHS=amd64 ./scripts/build-windows.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export PATH="${PATH}:$(go env GOPATH)/bin"
VERSION="$(cat VERSION 2>/dev/null || echo 0.0.0)"
ARCHS="${WINDOWS_ARCHS:-amd64 386}"
INSTALLER_DIR="$ROOT/build/windows/installer"
BOOTSTRAP="$INSTALLER_DIR/tmp/MicrosoftEdgeWebview2Setup.exe"
mkdir -p dist "$INSTALLER_DIR/tmp" build/bin

if ! command -v wails >/dev/null 2>&1; then
  echo "Falta wails: go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0" >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Falta python3 para alinear info.productVersion en wails.json" >&2
  exit 1
fi

if ! command -v makensis >/dev/null 2>&1; then
  echo "Falta makensis (paquete nsis)" >&2
  exit 1
fi

# Wails toma la versión del instalador desde wails.json, no desde VERSION.
python3 - "$VERSION" <<'PY'
import json
import sys
from pathlib import Path

version = sys.argv[1]
path = Path("wails.json")
data = json.loads(path.read_text(encoding="utf-8"))
info = data.setdefault("info", {})
if info.get("productVersion") != version:
    info["productVersion"] = version
    path.write_text(json.dumps(data, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
PY

WEBVIEW2_SHA256="63e5bf691a7ef836950a28ab98dca63a0572bdadabe15a69588e61cf7f1812a1"

ensure_webview2_bootstrapper() {
  local url="https://go.microsoft.com/fwlink/p/?LinkId=2124703"
  if [ -f "$BOOTSTRAP" ]; then
    if echo "${WEBVIEW2_SHA256}  ${BOOTSTRAP}" | sha256sum -c --status; then
      return 0
    fi
    echo "[dayflow] bootstrapper WebView2 local no coincide con el hash; se vuelve a bajar."
    rm -f "$BOOTSTRAP"
  fi
  echo "[dayflow] descargando bootstrapper WebView2..."
  if command -v curl >/dev/null 2>&1; then
    curl -fsSL -o "$BOOTSTRAP" "$url"
  elif command -v wget >/dev/null 2>&1; then
    wget -q -O "$BOOTSTRAP" "$url"
  else
    echo "Falta curl o wget para el bootstrapper WebView2" >&2
    exit 1
  fi
  if ! echo "${WEBVIEW2_SHA256}  ${BOOTSTRAP}" | sha256sum -c --status; then
    rm -f "$BOOTSTRAP"
    echo "El bootstrapper WebView2 no coincide con el SHA256 pineado" >&2
    exit 1
  fi
}

align_mingw() {
  local arch="$1"
  case "$arch" in
    amd64)
      export CC="${CC_AMD64:-x86_64-w64-mingw32-gcc}"
      export CXX="${CXX_AMD64:-x86_64-w64-mingw32-g++}"
      export GOOS=windows
      export GOARCH=amd64
      ;;
    386)
      if ! command -v i686-w64-mingw32-gcc >/dev/null 2>&1; then
        echo "Falta gcc-mingw-w64-i686 para Windows x86 (386)" >&2
        exit 1
      fi
      export CC="i686-w64-mingw32-gcc"
      export CXX="i686-w64-mingw32-g++"
      export GOOS=windows
      export GOARCH=386
      ;;
    *)
      echo "Arquitectura Windows no soportada: $arch" >&2
      exit 1
      ;;
  esac
}

build_exe() {
  local arch="$1"
  echo "[dayflow] Windows ${arch} (v${VERSION})"
  align_mingw "$arch"
  QUIET="${QUIET:-1}"
  # -tags webkit2_41 es solo Linux; no usarlo en cross Windows.
  if [ "$QUIET" = "1" ]; then
    set +e
    wails build -platform "windows/${arch}" -o "dayflow-${arch}" 2>&1 \
      | grep -v -E 'sponsors/leaanthony|If Wails is useful|♥'
    wails_status=${PIPESTATUS[0]}
    set -e
    if [ "$wails_status" -ne 0 ]; then
      echo "[dayflow] wails build windows/${arch} falló (código ${wails_status})" >&2
      exit "$wails_status"
    fi
  else
    wails build -platform "windows/${arch}" -o "dayflow-${arch}"
  fi
}

pe_machine() {
  python3 - "$1" <<'PY'
import sys
from pathlib import Path
data = Path(sys.argv[1]).read_bytes()
e_lfanew = int.from_bytes(data[0x3C:0x40], "little")
machine = int.from_bytes(data[e_lfanew + 4 : e_lfanew + 6], "little")
print({0x14C: "386", 0x8664: "amd64"}.get(machine, hex(machine)))
PY
}

resolve_binary() {
  local arch="$1"
  local cand
  # En cross Linux, Wails deja a veces el PE sin sufijo .exe
  for cand in \
    "$ROOT/build/bin/dayflow-${arch}.exe" \
    "$ROOT/build/bin/dayflow-${arch}"
  do
    if [ -f "$cand" ]; then
      local machine
      machine="$(pe_machine "$cand")"
      if [ "$machine" = "$arch" ]; then
        echo "$cand"
        return 0
      fi
    fi
  done
  echo "[dayflow] no hay binario Windows ${arch} válido en build/bin/" >&2
  ls -la "$ROOT/build/bin" >&2 || true
  exit 1
}

build_installer() {
  local arch="$1"
  local binary
  binary="$(resolve_binary "$arch")"
  local staged="$ROOT/build/bin/dayflow-${arch}.exe"
  if [ "$binary" != "$staged" ]; then
    cp -f "$binary" "$staged"
  fi
  binary="$staged"

  local define
  if [ "$arch" = "386" ]; then
    define="-DARG_DAYFLOW_386_BINARY=${binary}"
  else
    define="-DARG_DAYFLOW_AMD64_BINARY=${binary}"
  fi

  echo "[dayflow] NSIS ${arch}"
  (
    cd "$INSTALLER_DIR"
    makensis -V2 \
      -DINFO_PRODUCTVERSION="${VERSION}" \
      "$define" \
      project.nsi
  )

  local installer="$ROOT/build/bin/dayflow-${arch}-installer.exe"
  if [ ! -f "$installer" ]; then
    echo "[dayflow] no se generó $installer" >&2
    ls -la "$ROOT/build/bin" >&2 || true
    exit 1
  fi
}

ensure_webview2_bootstrapper

# Frontend una sola vez; cada arch recompila Go.
if [ ! -f frontend/dist/index.html ]; then
  make frontend
fi

built=0
for arch in $ARCHS; do
  build_exe "$arch"
  build_installer "$arch"
  machine="$(pe_machine "build/bin/dayflow-${arch}.exe")"
  if [ "$machine" != "$arch" ]; then
    echo "[dayflow] dayflow-${arch}.exe no es ${arch} (es ${machine})" >&2
    exit 1
  fi
  cp -f "build/bin/dayflow-${arch}.exe" dist/
  cp -f "build/bin/dayflow-${arch}-installer.exe" dist/
  built=1
done

if [ "$built" -eq 0 ]; then
  echo "[dayflow] WINDOWS_ARCHS vacío" >&2
  exit 1
fi

# Alias amd64 para quien espera dist/dayflow.exe
if [ -f dist/dayflow-amd64.exe ]; then
  cp -f dist/dayflow-amd64.exe dist/dayflow.exe
fi

if [ "${DAYFLOW_WINDOWS_SIGN:-required}" = "0" ]; then
  echo "[dayflow] omitiendo firma Windows (DAYFLOW_WINDOWS_SIGN=0)"
else
  echo "[dayflow] firmando binarios Windows"
  "$ROOT/scripts/sign-windows.sh"
fi

echo "[dayflow] artefactos Windows ${VERSION}:"
for arch in $ARCHS; do
  ls -lh "dist/dayflow-${arch}.exe" "dist/dayflow-${arch}-installer.exe"
done
if [ -f dist/dayflow.exe ]; then
  ls -lh dist/dayflow.exe
fi
