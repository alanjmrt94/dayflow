package main

import (
	"strings"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/app"
)

func TestEmbeddedFrontendIndex(t *testing.T) {
	data, err := assets.ReadFile("frontend/dist/index.html")
	if err != nil {
		t.Fatal(err)
	}
	html := string(data)
	if !strings.Contains(html, "<title>DayFlow</title>") {
		t.Fatalf("index.html sin título DayFlow:\n%s", html)
	}
	if !strings.Contains(html, `id="root"`) {
		t.Fatal("index.html sin #root")
	}
}

func TestAppNewFromMainPackage(t *testing.T) {
	t.Setenv("XDG_CONFIG_HOME", t.TempDir())
	application, err := app.New()
	if err != nil {
		t.Fatal(err)
	}
	if application.ConfigDir() == "" {
		t.Fatal("ConfigDir vacío")
	}
}
