package app

import (
	"encoding/base64"
	"testing"
)

func TestEncodeB64(t *testing.T) {
	got := encodeB64([]byte("dayflow"))
	want := base64.StdEncoding.EncodeToString([]byte("dayflow"))
	if got != want {
		t.Fatalf("got %q want %q", got, want)
	}
}

func TestNewAndListThemes(t *testing.T) {
	t.Setenv("XDG_CONFIG_HOME", t.TempDir())
	a, err := New()
	if err != nil {
		t.Fatal(err)
	}
	themes := a.ListThemes()
	if len(themes) == 0 {
		t.Fatal("ListThemes vacío")
	}
	if a.ConfigDir() == "" {
		t.Fatal("ConfigDir vacío")
	}
	if a.CurrentWeekID() == "" || a.CurrentMonthID() == "" {
		t.Fatal("ids de semana/mes vacíos")
	}
}
