package excel

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func TestImportWeekCSV(t *testing.T) {
	path := filepath.Join("testdata", "week-sample.csv")
	plan, err := ImportWeek(path, "2026-W12", "cats")
	if err != nil {
		t.Fatal(err)
	}
	if plan.WeekID != "2026-W12" || plan.ThemeID != "cats" {
		t.Fatalf("ids: %+v", plan)
	}
	if plan.Days[domain.DayLunes][0] != "Dentista" {
		t.Fatalf("lunes: %#v", plan.Days[domain.DayLunes])
	}
	if plan.Days[domain.DayMartes][0] != "Compras" {
		t.Fatalf("martes: %#v", plan.Days[domain.DayMartes])
	}
	if plan.Days[domain.DayViernes][0] != "Reunion" {
		t.Fatalf("viernes: %#v", plan.Days[domain.DayViernes])
	}
	if plan.Important[0] != "Pagar luz" {
		t.Fatalf("important: %#v", plan.Important)
	}
	if plan.MustDo[0] != "Llamar a Ana" || plan.MustDo[1] != "No pasa nada" {
		t.Fatalf("mustDo: %#v", plan.MustDo)
	}
	if plan.Goals[0].Text != "Correr 3 veces" {
		t.Fatalf("goals: %#v", plan.Goals)
	}
	if plan.Birthdays[0] != "Juan 12/03" || plan.Birthdays[1] != "Maria" {
		t.Fatalf("birthdays: %#v", plan.Birthdays)
	}
	if plan.Shopping[0].Text != "Leche" || plan.Shopping[1].Text != "Pan" {
		t.Fatalf("shopping: %#v", plan.Shopping)
	}
	if len(plan.Days[domain.DayLunes]) != 6 {
		t.Fatalf("day pad: %d", len(plan.Days[domain.DayLunes]))
	}
}

func TestImportWeekCSVAccentHeaders(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "accents.csv")
	content := "miércoles,cumpleaños,DEBO COMPRAR!\nYoga,Ana,Huevos\n"
	if err := writeFile(path, content); err != nil {
		t.Fatal(err)
	}
	plan, err := ImportWeek(path, "2026-W01", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if plan.Days[domain.DayMiercoles][0] != "Yoga" {
		t.Fatalf("miercoles: %#v", plan.Days[domain.DayMiercoles])
	}
	if plan.Birthdays[0] != "Ana" {
		t.Fatalf("birthdays: %#v", plan.Birthdays)
	}
	if plan.Shopping[0].Text != "Huevos" {
		t.Fatalf("shopping: %#v", plan.Shopping)
	}
}

func TestImportWeekUnsupported(t *testing.T) {
	_, err := ImportWeek("plan.txt", "2026-W01", "minimal")
	if err == nil {
		t.Fatal("expected error")
	}
}

func TestNormalizeHeader(t *testing.T) {
	if got := normalizeHeader("  Cumpleaños "); got != "cumpleanos" {
		t.Fatalf("got %q", got)
	}
	if got := normalizeHeader("DEBO COMPRAR!"); got != "debo comprar" {
		t.Fatalf("got %q", got)
	}
}

func writeFile(path, content string) error {
	return os.WriteFile(path, []byte(content), 0o644)
}
