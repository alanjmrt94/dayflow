#!/usr/bin/env bash
# Empaqueta DayFlow como AppImage (Linux amd64).
#
# El binario Wails sigue usando WebKitGTK del sistema (como el .deb).
# Runtime en el host: libwebkit2gtk-4.1-0, libgtk-3-0.
# Firma GPG opcional: DAYFLOW_APPIMAGE_SIGN=1 y clave local (no en CI).
#
# Uso: ./scripts/build-appimage.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

export PATH="${PATH}:$(go env GOPATH)/bin"
VERSION="$(cat VERSION 2>/dev/null || echo 0.0.0)"
APPIMAGE_DIR="$ROOT/build/appimage"
APPDIR="$APPIMAGE_DIR/DayFlow.AppDir"
DIST_DIR="$ROOT/dist"
TOOLS_DIR="$ROOT/build/tools"
APPIMAGETOOL="$TOOLS_DIR/appimagetool"
DESKTOP_ID="io.github.alanjmrt94.dayflow.desktop"

log() { printf '[dayflow appimage] %s\n' "$*"; }
die() { printf '[dayflow appimage] ERROR: %s\n' "$*" >&2; exit 1; }

[ "$(uname -s)" = "Linux" ] || die "Este script solo aplica en Linux."

arch="$(uname -m)"
case "$arch" in
  x86_64|amd64) arch="x86_64" ;;
  *) die "AppImage DayFlow está armado para x86_64 (host: $arch)" ;;
esac

APPIMAGETOOL_SHA256="e8c1169c4af66c3184d7ee110713d4be04befe671fa358e2c1591ee840553b03"

ensure_appimagetool() {
  mkdir -p "$TOOLS_DIR"
  local url="https://github.com/AppImage/appimagetool/releases/download/continuous/appimagetool-${arch}.AppImage"
  if [ -x "$APPIMAGETOOL" ]; then
    if echo "${APPIMAGETOOL_SHA256}  ${APPIMAGETOOL}" | sha256sum -c --status; then
      return 0
    fi
    log "appimagetool local no coincide con el hash pineado; se vuelve a bajar."
    rm -f "$APPIMAGETOOL"
  fi
  log "Descargando appimagetool..."
  if command -v wget >/dev/null 2>&1; then
    wget -q -O "$APPIMAGETOOL" "$url"
  elif command -v curl >/dev/null 2>&1; then
    curl -fsSL -o "$APPIMAGETOOL" "$url"
  else
    die "Se requiere wget o curl para descargar appimagetool."
  fi
  if ! echo "${APPIMAGETOOL_SHA256}  ${APPIMAGETOOL}" | sha256sum -c --status; then
    rm -f "$APPIMAGETOOL"
    die "appimagetool no coincide con el SHA256 pineado."
  fi
  chmod +x "$APPIMAGETOOL"
}

if [ ! -x build/bin/dayflow ]; then
  log "Compilando binario Linux..."
  make build
fi

ensure_appimagetool

log "Montando AppDir..."
rm -rf "$APPDIR"
mkdir -p \
  "$APPDIR/usr/bin" \
  "$APPDIR/usr/share/applications" \
  "$APPDIR/usr/share/metainfo" \
  "$APPDIR/usr/share/icons/hicolor/256x256/apps" \
  "$APPDIR/usr/share/icons/hicolor/128x128/apps"

install -m 755 build/bin/dayflow "$APPDIR/usr/bin/dayflow"
install -m 644 packaging/desktop/dayflow.desktop "$APPDIR/$DESKTOP_ID"
install -m 644 packaging/desktop/dayflow.desktop "$APPDIR/usr/share/applications/$DESKTOP_ID"
install -m 644 packaging/appimage/io.github.alanjmrt94.dayflow.appdata.xml \
  "$APPDIR/usr/share/metainfo/io.github.alanjmrt94.dayflow.appdata.xml"

python3 - "$ROOT/build/appicon.png" "$APPDIR" <<'PY'
import sys
from pathlib import Path
from PIL import Image

src = Path(sys.argv[1])
appdir = Path(sys.argv[2])
# Pillow 9 (Ubuntu 22.04 / CI) no tiene Image.Resampling; LANCZOS sigue ahí.
resample = getattr(getattr(Image, "Resampling", Image), "LANCZOS")
im = Image.open(src).convert("RGBA")
im.resize((256, 256), resample).save(appdir / "dayflow.png", format="PNG")
diricon = im.resize((256, 256), resample)
diricon.save(appdir / ".DirIcon", format="PNG")
im.resize((256, 256), resample).save(
    appdir / "usr/share/icons/hicolor/256x256/apps/dayflow.png", format="PNG"
)
im.resize((128, 128), resample).save(
    appdir / "usr/share/icons/hicolor/128x128/apps/dayflow.png", format="PNG"
)
PY

cat > "$APPDIR/AppRun" <<'EOF'
#!/bin/sh
set -e
APPDIR="$(dirname "$(readlink -f "$0")")"
export APPDIR
if ! ldconfig -p 2>/dev/null | grep -q 'libwebkit2gtk-4.1'; then
  if [ ! -e /usr/lib/x86_64-linux-gnu/libwebkit2gtk-4.1.so.0 ] && \
     [ ! -e /usr/lib/libwebkit2gtk-4.1.so.0 ]; then
    echo "DayFlow AppImage necesita libwebkit2gtk-4.1-0 y libgtk-3-0 en el sistema." >&2
  fi
fi
exec "$APPDIR/usr/bin/dayflow" "$@"
EOF
chmod +x "$APPDIR/AppRun"

mkdir -p "$DIST_DIR"
OUTPUT="$DIST_DIR/DayFlow-${VERSION}-${arch}.AppImage"
rm -f "$OUTPUT" "$OUTPUT.zsync"

sign_args=()
if [ "${DAYFLOW_APPIMAGE_SIGN:-0}" = "1" ] && command -v gpg >/dev/null 2>&1; then
  key="${DAYFLOW_GPG_KEY_ID:-73140C59FF3EBE5D}"
  if gpg --list-secret-keys --with-colons "$key" >/dev/null 2>&1; then
    log "Firmando AppImage con GPG $key"
    sign_args=(-s --sign-key "$key")
  else
    log "AVISO: no está la clave secreta $key; AppImage sin firma."
  fi
fi

update_info="gh-releases-zsync|alanjmrt94|dayflow|latest|DayFlow-*-${arch}.AppImage.zsync"
log "Generando $OUTPUT"
ARCH="$arch" APPIMAGE_EXTRACT_AND_RUN=1 \
  "$APPIMAGETOOL" -u "$update_info" "${sign_args[@]}" "$APPDIR" "$OUTPUT"
chmod +x "$OUTPUT"

if [ -f "$OUTPUT.zsync" ]; then
  log "zsync: $OUTPUT.zsync"
elif [ -f "$ROOT/$(basename "$OUTPUT").zsync" ]; then
  mv -f "$ROOT/$(basename "$OUTPUT").zsync" "$OUTPUT.zsync"
fi

log "Listo: $OUTPUT"
log "Runtime: libwebkit2gtk-4.1-0 libgtk-3-0"
ls -lh "$OUTPUT"
