APP=dayflow
PACKAGE_NAME = dayflow
VERSION := $(shell cat VERSION 2>/dev/null || echo 0.1.0)
DEB_VERSION = 1
FULL_VERSION = $(VERSION)-$(DEB_VERSION)

export PATH := $(PATH):$(shell go env GOPATH)/bin

# Wails CLI adds `production` alone; go build needs it explicitly.
WAILS_TAGS ?= webkit2_41
GO_TAGS ?= production,webkit2_41

# El CLI de Wails siempre imprime el footer de sponsor (sin flag oficial).
# QUIET=1 (default) filtra esas líneas. QUIET=0 las muestra.
QUIET ?= 1

SHARED_KEYS ?=
DEBSIGN_KEYID ?= 5077A813F9AE818752168EA173140C59FF3EBE5D
LAUNCHPAD_PPA ?= ppa:alanjmrt94/ubuntu-tools
# Series PPA: jammy (webkit2gtk-4.1) / noble / resolute / stonking. Sin focal ni plucky/questing.
PPA_SERIES ?= jammy noble resolute stonking

DIST_DIR = dist
PARENT_DIR = ..
DESTDIR ?=
PREFIX ?= /usr

.PHONY: build run dev test tidy frontend frontend-dev generate doctor go-build \
	help clean clean-build install-system gather-dist load-ppa-env \
	deb deb-src sign upload ppa-series ppa-series-upload \
	appimage windows macos

define filter_wails
if [ "$(QUIET)" = "1" ]; then \
	grep -v -E 'sponsors/leaanthony|If Wails is useful|♥' || true; \
else \
	cat; \
fi
endef

help:
	@echo "DayFlow $(VERSION)"
	@echo "Targets: doctor frontend build run test deb deb-src sign upload"
	@echo "         ppa-series appimage windows macos generate"
	@echo "upload / ppa-series-upload = dput — solo con pedido explícito"
	@echo "Scripts: ./scripts/build-linux.sh ./scripts/build-windows.sh"
	@echo "         ./scripts/build-macos.sh ./scripts/build-appimage.sh"

doctor:
	@command -v go >/dev/null && go version || (echo "go missing" && exit 1)
	@command -v wails >/dev/null && wails version 2>&1 | $(filter_wails) || (echo "wails missing: go install github.com/wailsapp/wails/v2/cmd/wails@v2.16.0" && exit 1)
	@command -v npm >/dev/null && npm -v || (echo "npm missing" && exit 1)
	@pkg-config --exists webkit2gtk-4.1 && echo "webkit2gtk-4.1: ok" || echo "webkit2gtk-4.1: missing (apt install libwebkit2gtk-4.1-dev)"
	@echo "config: $$HOME/.config/dayflow/"
	@echo "VERSION=$(VERSION) QUIET=$(QUIET) GO_TAGS=$(GO_TAGS)"
	@echo "PPA=$(LAUNCHPAD_PPA) series=$(PPA_SERIES) (upload solo con pedido explícito)"

frontend:
	cd frontend && npm ci && npm run build

frontend-dev:
	cd frontend && npm run dev

generate:
	wails generate module 2>&1 | $(filter_wails)

# Build completo vía Wails (bindings + frontend + binario).
build: frontend
	@set -o pipefail; wails build -tags "$(WAILS_TAGS)" 2>&1 | $(filter_wails)

# Recompilar solo Go (frontend/dist ya generado). Sin mensaje sponsor del CLI.
go-build:
	@mkdir -p build/bin
	# Evita que un CC de MinGW (cross Windows) rompa el binario Linux.
	env -u CC -u CXX -u GOOS -u GOARCH -u CGO_ENABLED \
		go build -tags "$(GO_TAGS)" -o build/bin/$(APP) .

run: frontend go-build
	./build/bin/$(APP)

dev:
	@set -o pipefail; wails dev -tags "$(WAILS_TAGS)" 2>&1 | $(filter_wails)

test:
	go test ./...

tidy:
	go mod tidy

install-system: go-build
	install -d $(DESTDIR)$(PREFIX)/bin
	install -d $(DESTDIR)$(PREFIX)/share/applications
	install -d $(DESTDIR)$(PREFIX)/share/icons/hicolor/256x256/apps
	install -d $(DESTDIR)$(PREFIX)/share/doc/$(PACKAGE_NAME)
	install -m 755 build/bin/$(APP) $(DESTDIR)$(PREFIX)/bin/$(APP)
	install -m 644 packaging/desktop/dayflow.desktop \
		$(DESTDIR)$(PREFIX)/share/applications/dayflow.desktop
	install -m 644 build/appicon.png \
		$(DESTDIR)$(PREFIX)/share/icons/hicolor/256x256/apps/dayflow.png
	install -m 644 README.md README-es.md LICENSE CHANGELOG.md CHANGELOG-es.md \
		$(DESTDIR)$(PREFIX)/share/doc/$(PACKAGE_NAME)/ 2>/dev/null || true

gather-dist:
	@mkdir -p $(DIST_DIR)
	@moved=0; \
	for f in $(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)* \
		$(PARENT_DIR)/$(PACKAGE_NAME)-dbgsym_$(VERSION)*; do \
		[ -e "$$f" ] || continue; \
		mv -f "$$f" $(DIST_DIR)/; \
		moved=1; \
	done; \
	if [ "$$moved" -eq 0 ]; then \
		echo "No se encontraron artefactos en $(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*"; \
		exit 1; \
	fi; \
	echo "Artefactos en $(DIST_DIR)/:"; \
	ls -1 $(DIST_DIR)/$(PACKAGE_NAME)_$(VERSION)* 2>/dev/null || true

clean-build:
	rm -rf build/bin debian/$(PACKAGE_NAME) debian/.debhelper
	rm -f debian/files debian/debhelper-build-stamp debian/$(PACKAGE_NAME).substvars
	rm -f $(PACKAGE_NAME)_*.deb $(PACKAGE_NAME)_*.tar.* $(PACKAGE_NAME)_*.dsc \
		$(PACKAGE_NAME)_*.changes $(PACKAGE_NAME)_*.buildinfo $(PACKAGE_NAME)_*.upload
	rm -f $(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.tar.* \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.dsc \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.changes \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.buildinfo \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.upload \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.deb \
		$(PARENT_DIR)/$(PACKAGE_NAME)_$(VERSION)*.ddeb
	dh_clean 2>/dev/null || true

clean: clean-build
	rm -rf $(DIST_DIR)

load-ppa-env:
	@if [ -n "$(SHARED_KEYS)" ] && [ -f "$(SHARED_KEYS)/launchpad/ubuntu-tools.env" ]; then \
		echo "Usando $(SHARED_KEYS)/launchpad/ubuntu-tools.env"; \
	else \
		echo "Aviso: SHARED_KEYS no apunta a ubuntu-tools.env; usando defaults del Makefile"; \
	fi

# -d: ignora Build-Depends del sistema (Go/npm suelen estar fuera de apt).
# Launchpad sí resolverá golang-go / nodejs del control.
deb: clean-build load-ppa-env
	@echo "Construyendo paquete binario $(FULL_VERSION)..."
	@if [ ! -f frontend/dist/index.html ]; then $(MAKE) frontend; fi
	dpkg-buildpackage -b -us -uc -d
	@$(MAKE) gather-dist

deb-src: clean-build load-ppa-env
	@echo "Construyendo source $(FULL_VERSION)..."
	@if [ ! -f frontend/dist/index.html ]; then $(MAKE) frontend; fi
	dpkg-buildpackage -S -us -uc -d
	@$(MAKE) gather-dist

sign: load-ppa-env
	@key="$(DEBSIGN_KEYID)"; \
	if [ -n "$(SHARED_KEYS)" ] && [ -f "$(SHARED_KEYS)/launchpad/ubuntu-tools.env" ]; then \
		set -a; . "$(SHARED_KEYS)/launchpad/ubuntu-tools.env"; set +a; key="$$DEBSIGN_KEYID"; \
	fi; \
	changes="$(DIST_DIR)/$(PACKAGE_NAME)_$(FULL_VERSION)_source.changes"; \
	[ -f "$$changes" ] || changes="$(DIST_DIR)/$(PACKAGE_NAME)_$(FULL_VERSION)_amd64.changes"; \
	[ -f "$$changes" ] || { echo "Falta .changes en $(DIST_DIR)/"; exit 1; }; \
	debsign -k "$$key" "$$changes"

# dput al PPA — NUNCA ejecutar sin pedido explícito del usuario.
upload: load-ppa-env
	@ppa="$(LAUNCHPAD_PPA)"; \
	if [ -n "$(SHARED_KEYS)" ] && [ -f "$(SHARED_KEYS)/launchpad/ubuntu-tools.env" ]; then \
		set -a; . "$(SHARED_KEYS)/launchpad/ubuntu-tools.env"; set +a; ppa="$$LAUNCHPAD_PPA"; \
	fi; \
	changes="$(DIST_DIR)/$(PACKAGE_NAME)_$(FULL_VERSION)_source.changes"; \
	[ -f "$$changes" ] || { echo "Falta $$changes (hacé make deb-src + sign antes)"; exit 1; }; \
	echo "Subiendo a $$ppa (pedido explícito requerido en chat)"; \
	dput "$$ppa" "$$changes"

ppa-series:
	@test -f scripts/ppa-release-series.sh || { echo "Falta scripts/ppa-release-series.sh"; exit 1; }
	SERIES="$(PPA_SERIES)" VERSION="$(VERSION)" DEB_VERSION="$(DEB_VERSION)" \
		SHARED_KEYS="$(SHARED_KEYS)" ./scripts/ppa-release-series.sh

ppa-series-upload:
	@test -f scripts/ppa-release-series.sh || { echo "Falta scripts/ppa-release-series.sh"; exit 1; }
	SERIES="$(PPA_SERIES)" VERSION="$(VERSION)" DEB_VERSION="$(DEB_VERSION)" \
		SHARED_KEYS="$(SHARED_KEYS)" UPLOAD=1 ./scripts/ppa-release-series.sh

appimage:
	./scripts/build-appimage.sh

windows:
	./scripts/build-windows.sh

macos:
	./scripts/build-macos.sh
