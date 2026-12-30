#!/usr/bin/env bash
# Compila DayFlow.app (y .dmg si hay hdiutil) en macOS.
#
# Wails no soporta cross-compile a Darwin desde Linux.
# Este script debe correr en una Mac (Intel o Apple Silicon).
# Smoke real queda para cuando haya una Mac a mano.
#
# Uso:
#   ./scripts/build-macos.sh                 # arquitectura nativa
#   MACOS_ARCHS="amd64 arm64" ./scripts/build-macos.sh
#   MACOS_ARCHS=universal ./scripts/build-macos.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export PATH="${PATH}:$(go env GOPATH)/bin"
VERSION="$(cat VERSION 2>/dev/null || echo 0.0.0)"
mkdir -p dist

if [ "$(uname -s)" != "Darwin" ]; then
  echo "Este script solo aplica en macOS. Wails no cruza Darwin desde Linux." >&2
  echo "Assets listos: build/darwin/Info.plist, build/appicon.png (Wails genera iconfile.icns)." >&2
  exit 1
fi

if ! command -v wails >/dev/null 2>&1; then
  echo "Falta wails: go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0" >&2
  exit 1
fi

if ! command -v python3 >/dev/null 2>&1; then
  echo "Falta python3 para alinear info.productVersion en wails.json" >&2
  exit 1
fi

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

native_arch() {
  case "$(uname -m)" in
    arm64|aarch64) echo arm64 ;;
    x86_64|amd64) echo amd64 ;;
    *) echo "amd64" ;;
  esac
}

ARCHS="${MACOS_ARCHS:-$(native_arch)}"

package_app() {
  local arch="$1"
  local app_src="build/bin/dayflow.app"
  local app_dst="dist/DayFlow-${VERSION}-darwin-${arch}.app"
  rm -rf "$app_dst"
  cp -a "$app_src" "$app_dst"

  if command -v hdiutil >/dev/null 2>&1; then
    local dmg="dist/DayFlow-${VERSION}-darwin-${arch}.dmg"
    rm -f "$dmg"
    hdiutil create -volname "DayFlow" -srcfolder "$app_dst" -ov -format UDZO "$dmg"
  fi
}

for arch in $ARCHS; do
  echo "[dayflow] macOS ${arch} (v${VERSION})"
  QUIET="${QUIET:-1}"
  if [ "$QUIET" = "1" ]; then
    set +e
    wails build -platform "darwin/${arch}" 2>&1 \
      | grep -v -E 'sponsors/leaanthony|If Wails is useful|♥'
    wails_status=${PIPESTATUS[0]}
    set -e
    if [ "$wails_status" -ne 0 ]; then
      echo "[dayflow] wails build darwin/${arch} falló (código ${wails_status})" >&2
      exit "$wails_status"
    fi
  else
    wails build -platform "darwin/${arch}"
  fi
  package_app "$arch"
done

echo "[dayflow] artefactos macOS en dist/:"
ls -lh dist/DayFlow-*-darwin-* 2>/dev/null || ls -lh dist/
echo "Datos de usuario: ~/.config/dayflow/"
echo "Sin smoke en Mac todavía. Firma / notarización: solo con pedido."
