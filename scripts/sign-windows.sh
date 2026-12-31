#!/usr/bin/env bash
# Firma Authenticode de los .exe de DayFlow.
# Certificado lab compartido en _shared-keys (fuera de git).
# SignPath reemplaza este camino cuando esté aprobado.
# El build local de Windows exige firma: si falta el certificado o la herramienta, falla.
# En CI se puede omitir con DAYFLOW_WINDOWS_SIGN=0 si no hay secretos Authenticode.
#
# Uso:
#   ./scripts/sign-windows.sh
#   ./scripts/sign-windows.sh dist/dayflow-amd64.exe dist/dayflow-amd64-installer.exe
#
# Guía: AUTHENTICODE / SHARED_KEYS (fuera del repo).
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

if [ "${DAYFLOW_WINDOWS_SIGN:-required}" = "0" ]; then
  echo "Firma Windows omitida (DAYFLOW_WINDOWS_SIGN=0)."
  exit 0
fi

if [ "$#" -eq 0 ]; then
  files=()
  for cand in \
    dist/dayflow-amd64.exe \
    dist/dayflow-386.exe \
    dist/dayflow-amd64-installer.exe \
    dist/dayflow-386-installer.exe \
    dist/dayflow.exe; do
    if [ -f "$cand" ]; then
      files+=("$cand")
    fi
  done
  if [ "${#files[@]}" -eq 0 ]; then
    echo "No hay .exe de Windows en dist/ para firmar" >&2
    exit 1
  fi
  set -- "${files[@]}"
fi

SHARED_KEYS="${SHARED_KEYS:-}"
ENV_FILE=""
SIGN_SHARED="${AUTHENTICODE_SIGN_SCRIPT:-}"
if [ -n "$SHARED_KEYS" ]; then
  ENV_FILE="${SHARED_KEYS}/authenticode/windows-codesign.env"
fi

export PATH="${HOME}/.local/bin:${PATH}"

if [ -f "$ENV_FILE" ]; then
  # shellcheck disable=SC1090
  set -a
  . "$ENV_FILE"
  set +a
fi

PFX="${AUTHENTICODE_PFX:-}"
PASS="${AUTHENTICODE_PFX_PASSWORD:-}"
TSA="${AUTHENTICODE_TIMESTAMP_URL:-https://timestamp.digicert.com}"

if [ -z "$PFX" ] || [ ! -f "$PFX" ]; then
  echo "Falta el certificado Authenticode." >&2
  if [ -z "$ENV_FILE" ] || [ ! -f "$ENV_FILE" ]; then
    echo "Falta AUTHENTICODE_PFX o SHARED_KEYS con el env de firma." >&2
  fi
  echo "Los binarios locales de Windows tienen que salir firmados." >&2
  echo "Guía: 06_Templates/_shared/publishing/windows-authenticode.md" >&2
  exit 1
fi

# Comprueba que el PE tenga tabla de certificados (IMAGE_DIRECTORY_ENTRY_SECURITY).
pe_signed() {
  python3 - "$1" <<'PY'
import sys
from pathlib import Path
data = Path(sys.argv[1]).read_bytes()
e_lfanew = int.from_bytes(data[0x3C:0x40], "little")
magic = int.from_bytes(data[e_lfanew + 24 : e_lfanew + 26], "little")
dd_off = e_lfanew + 24 + (96 if magic == 0x10B else 112)
cert_size = int.from_bytes(data[dd_off + 4 * 8 + 4 : dd_off + 4 * 8 + 8], "little")
sys.exit(0 if cert_size > 0 else 1)
PY
}

if [ -n "$SIGN_SHARED" ] && [ -x "$SIGN_SHARED" ] && [ -n "$ENV_FILE" ] && [ -f "$ENV_FILE" ]; then
  SHARED_KEYS="$SHARED_KEYS" "$SIGN_SHARED" \
    --name "DayFlow" \
    --url "https://github.com/alanjmrt94/dayflow" \
    "$@"
else
  # Respaldo: osslsigncode con AUTHENTICODE_PFX (local o secretos de CI).
  sign_one() {
    local file="$1"
    [ -f "$file" ] || {
      echo "No está $file" >&2
      return 1
    }
    if command -v osslsigncode >/dev/null 2>&1; then
      passfile="$(mktemp)"
      chmod 600 "$passfile"
      printf '%s' "$PASS" >"$passfile"
      osslsigncode sign -pkcs12 "$PFX" -readpass "$passfile" \
        -n "DayFlow" -i "https://github.com/alanjmrt94/dayflow" \
        -h sha256 -t "$TSA" -in "$file" -out "${file}.signed"
      rm -f "$passfile"
      mv -f "${file}.signed" "$file"
    else
      echo "Falta osslsigncode (Linux) o el script compartido de firma" >&2
      exit 1
    fi
    echo "Firmado: $file"
  }

  for f in "$@"; do
    sign_one "$f"
  done
fi

for f in "$@"; do
  if ! pe_signed "$f"; then
    echo "Sin firma Authenticode: $f" >&2
    exit 1
  fi
done
