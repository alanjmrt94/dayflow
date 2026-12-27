#!/usr/bin/env bash
# Compila DayFlow para Linux (Ubuntu) y copia el binario a dist/.
# Uso: ./scripts/build-linux.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

VERSION="$(cat VERSION 2>/dev/null || echo 0.0.0)"
mkdir -p dist

echo "[dayflow] versión ${VERSION} — frontend + go-build"
env -u CC -u CXX -u GOOS -u GOARCH make frontend
env -u CC -u CXX -u GOOS -u GOARCH make go-build

install -m 755 build/bin/dayflow "dist/dayflow"
VERSIONED="dist/dayflow-${VERSION}-linux-amd64"
cp -f build/bin/dayflow "$VERSIONED"

echo "[dayflow] listo ${VERSION}:"
ls -lh dist/dayflow "$VERSIONED"
