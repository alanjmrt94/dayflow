package store

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func TestMigrateLegacyToCasa(t *testing.T) {
	root := t.TempDir()
	st, err := New(root)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"weekId":"2026-W12","themeId":"cats","days":{"lunes":["Dentista"]}}`)
	if err := os.WriteFile(filepath.Join(root, "week-2026-W12.json"), legacy, 0o600); err != nil {
		t.Fatal(err)
	}
	if err := st.MigrateLegacy(); err != nil {
		t.Fatal(err)
	}
	if _, err := os.Stat(filepath.Join(root, "week-2026-W12.json")); !os.IsNotExist(err) {
		t.Fatal("legacy week should move")
	}
	profile, err := st.UseProfile("casa")
	if err != nil {
		t.Fatal(err)
	}
	loaded, err := profile.LoadWeek("2026-W12", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if loaded.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("%#v", loaded.Days[domain.DayLunes])
	}
}

func TestApplyBirthdaysToWeek(t *testing.T) {
	plan := domain.EmptyWeek("2026-W12", "minimal")
	items := []domain.Birthday{{Name: "Ana", Month: 3, Day: 16}}
	got := ApplyBirthdaysToWeek(plan, items)
	if got.Birthdays[0].Text != "Ana 16/03" {
		t.Fatalf("%#v", got.Birthdays)
	}
}
