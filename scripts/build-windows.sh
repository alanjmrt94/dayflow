#!/usr/bin/env bash
# Compila DayFlow para Windows (amd64) con instalador NSIS vía Wails.
#
# Requisitos típicos en Linux (cross-compile):
#   - wails CLI
#   - toolchain MinGW (ej. gcc-mingw-w64)
#   - nsis (para -nsis)
#
# Smoke real del .exe queda para una máquina Windows (post-revisión).
#
# Uso: ./scripts/build-windows.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export PATH="${PATH}:$(go env GOPATH)/bin"
VERSION="$(cat VERSION 2>/dev/null || echo 0.0.0)"
mkdir -p dist

if ! command -v wails >/dev/null 2>&1; then
  echo "Falta wails: go install github.com/wailsapp/wails/v2/cmd/wails@latest" >&2
  exit 1
fi

echo "[dayflow] Windows amd64 + NSIS (v${VERSION})"
# -tags webkit2_41 es solo Linux; no usarlo en cross Windows.
QUIET="${QUIET:-1}"
if [ "$QUIET" = "1" ]; then
  set -o pipefail
  wails build -platform windows/amd64 -nsis 2>&1 \
    | grep -v -E 'sponsors/leaanthony|If Wails is useful|♥' || true
else
  wails build -platform windows/amd64 -nsis
fi

# Wails suele dejar artefactos en build/bin/
shopt -s nullglob
moved=0
for f in build/bin/*.exe build/bin/*installer* build/bin/*.msi; do
  [ -e "$f" ] || continue
  cp -f "$f" dist/
  moved=1
done
if [ "$moved" -eq 0 ]; then
  echo "[dayflow] aviso: no se encontraron .exe en build/bin/ — revisá la salida de wails" >&2
  ls -la build/bin/ 2>/dev/null || true
  exit 1
fi

echo "[dayflow] artefactos Windows en dist/:"
ls -lh dist/*.{exe,msi} 2>/dev/null || ls -lh dist/
