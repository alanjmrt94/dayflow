#!/usr/bin/env bash
# Fuente + firma (y dput opcional) de DayFlow para varias series Ubuntu.
# Uso:
#   ./scripts/ppa-release-series.sh              # deb-src + sign
#   UPLOAD=1 ./scripts/ppa-release-series.sh     # también dput — solo con pedido
#   SERIES="jammy noble" ./scripts/ppa-release-series.sh

set -euo pipefail

ROOT_DIR="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT_DIR"

if [[ -n "${SHARED_KEYS:-}" && -f "${SHARED_KEYS}/launchpad/ubuntu-tools.env" ]]; then
  # shellcheck disable=SC1091
  set -a
  # shellcheck source=/dev/null
  . "${SHARED_KEYS}/launchpad/ubuntu-tools.env"
  set +a
fi

DEBSIGN_KEYID="${DEBSIGN_KEYID:-5077A813F9AE818752168EA173140C59FF3EBE5D}"
LAUNCHPAD_PPA="${LAUNCHPAD_PPA:-ppa:alanjmrt94/ubuntu-tools}"
UPLOAD="${UPLOAD:-0}"

# webkit2gtk-4.1: jammy en adelante. Sin focal. Sin plucky/questing.
DEFAULT_SERIES=(jammy noble resolute)
if [[ -n "${SERIES:-}" ]]; then
  # shellcheck disable=SC2206
  SERIES_LIST=($SERIES)
else
  SERIES_LIST=("${DEFAULT_SERIES[@]}")
fi

VERSION="${VERSION:-$(cat VERSION 2>/dev/null || true)}"
DEB_VERSION="${DEB_VERSION:-1}"
if [[ -z "$VERSION" ]]; then
  echo "Error: no se pudo leer VERSION"
  exit 1
fi

# Wails pide Go 1.25; jammy/noble traen uno más viejo. Launchpad no tiene red.
PPA_GO_VERSION="${PPA_GO_VERSION:-1.26.12}"
PPA_GO_SHA256="${PPA_GO_SHA256:-625e6b3f7170876645a980a9c5813c1bba8b3182ba2d06f002b8dcbb599b9f1f}"
PPA_GO_TAR="$ROOT_DIR/build/ppa-go.linux-amd64.tar.gz"

ensure_frontend() {
  if [[ ! -f frontend/dist/index.html ]]; then
    make frontend
  fi
}

ensure_vendor() {
  # El árbol extraído de Go no puede vivir dentro del módulo.
  rm -rf "$ROOT_DIR/build/ppa-go"
  echo "Vendoreando módulos Go para el build offline del PPA..."
  go mod vendor
}

ensure_ppa_go() {
  mkdir -p "$ROOT_DIR/build"
  if [[ -f "$PPA_GO_TAR" ]] && echo "${PPA_GO_SHA256}  $PPA_GO_TAR" | sha256sum -c - >/dev/null; then
    echo "Toolchain PPA: tarball ya presente"
    return 0
  fi
  local tarball="go${PPA_GO_VERSION}.linux-amd64.tar.gz"
  local url="https://go.dev/dl/${tarball}"
  echo "Descargando ${tarball} para builds jammy/noble..."
  curl -fsSL -o "$PPA_GO_TAR" "$url"
  echo "${PPA_GO_SHA256}  $PPA_GO_TAR" | sha256sum -c -
}

ensure_frontend
ensure_vendor
ensure_ppa_go

CHANGELOG_BAK="$(mktemp)"
cp debian/changelog "$CHANGELOG_BAK"

restore_changelog() {
  cp "$CHANGELOG_BAK" debian/changelog
  rm -f "$CHANGELOG_BAK"
}
trap restore_changelog EXIT

echo "PPA: ${LAUNCHPAD_PPA}"
echo "Version: ${VERSION}-${DEB_VERSION}"
echo "Series: ${SERIES_LIST[*]}"
echo "Sign key: ${DEBSIGN_KEYID}"
echo "Upload: ${UPLOAD}"
echo

if [[ "$UPLOAD" == "1" ]]; then
  echo "UPLOAD=1: dput al PPA. Solo con pedido explícito en el mensaje."
fi

for series in "${SERIES_LIST[@]}"; do
  pkg_version="${VERSION}-${DEB_VERSION}~${series}1"
  echo "======== ${series} (${pkg_version}) ========"

  cat > debian/changelog <<EOF
dayflow (${pkg_version}) ${series}; urgency=medium

  * Build for Ubuntu ${series}.
  * Digital fridge almanac for ppa:alanjmrt94/ubuntu-tools.

 -- alanjmrt94 <alanjmartinez94@gmail.com>  $(date -R)
EOF

  make clean-build >/dev/null
  mkdir -p dist
  ensure_frontend
  dpkg-buildpackage -S -us -uc -d

  shopt -s nullglob
  moved=0
  for f in "../dayflow_${pkg_version}"*; do
    mv -f "$f" dist/
    moved=1
  done
  shopt -u nullglob
  if [[ "$moved" -eq 0 ]]; then
    echo "Error: no hay artefactos en ../dayflow_${pkg_version}*"
    exit 1
  fi

  changes="dist/dayflow_${pkg_version}_source.changes"
  if [[ ! -f "$changes" ]]; then
    echo "Error: missing $changes"
    exit 1
  fi

  if ! command -v debsign >/dev/null 2>&1; then
    echo "Error: debsign not found. Install: sudo apt install devscripts dput"
    exit 1
  fi

  debsign -k "$DEBSIGN_KEYID" "$changes"

  if [[ "$UPLOAD" == "1" ]]; then
    if ! command -v dput >/dev/null 2>&1; then
      echo "Error: dput not found. Install: sudo apt install dput"
      exit 1
    fi
    dput "$LAUNCHPAD_PPA" "$changes"
  else
    echo "Firmado: $changes (sin subir; UPLOAD=1 para dput)"
  fi
  echo
done

echo "Listo. Changelog del repo restaurado. Artefactos en dist/."
if [[ "$UPLOAD" != "1" ]]; then
  echo "Para subir todo: UPLOAD=1 ./scripts/ppa-release-series.sh"
fi
