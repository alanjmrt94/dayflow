#!/usr/bin/env bash
# Regenera bindings Wails y falla si frontend/wailsjs no coincide con internal/app.
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export PATH="${PATH}:$(go env GOPATH)/bin"

if ! command -v wails >/dev/null 2>&1; then
  echo "Falta wails: go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0" >&2
  exit 1
fi

make generate >/dev/null

# Wails a veces marca runtime como ejecutable; el repo los guarda 644.
if [ -d frontend/wailsjs/runtime ]; then
  chmod a-x frontend/wailsjs/runtime/* 2>/dev/null || true
fi

if [ -n "$(git status --porcelain -- frontend/wailsjs)" ]; then
  echo "Los bindings de frontend/wailsjs no coinciden con internal/app." >&2
  echo "Corré: make generate" >&2
  git status --porcelain -- frontend/wailsjs >&2 || true
  git diff -- frontend/wailsjs >&2 || true
  exit 1
fi

echo "Bindings Wails al día."
