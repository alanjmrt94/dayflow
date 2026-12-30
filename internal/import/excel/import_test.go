package excel

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
	"github.com/xuri/excelize/v2"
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
	if plan.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("lunes: %#v", plan.Days[domain.DayLunes])
	}
	if plan.Days[domain.DayMartes][0].Text != "Compras" {
		t.Fatalf("martes: %#v", plan.Days[domain.DayMartes])
	}
	if plan.Days[domain.DayViernes][0].Text != "Reunion" {
		t.Fatalf("viernes: %#v", plan.Days[domain.DayViernes])
	}
	if plan.Important[0].Text != "Pagar luz" {
		t.Fatalf("important: %#v", plan.Important)
	}
	if plan.MustDo[0].Text != "Llamar a Ana" || plan.MustDo[1].Text != "No pasa nada" {
		t.Fatalf("mustDo: %#v", plan.MustDo)
	}
	if plan.Goals[0].Text != "Correr 3 veces" {
		t.Fatalf("goals: %#v", plan.Goals)
	}
	if plan.Birthdays[0].Text != "Juan 12/03" || plan.Birthdays[1].Text != "Maria" {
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
	if plan.Days[domain.DayMiercoles][0].Text != "Yoga" {
		t.Fatalf("miercoles: %#v", plan.Days[domain.DayMiercoles])
	}
	if plan.Birthdays[0].Text != "Ana" {
		t.Fatalf("birthdays: %#v", plan.Birthdays)
	}
	if plan.Shopping[0].Text != "Huevos" {
		t.Fatalf("shopping: %#v", plan.Shopping)
	}
}

func TestImportWeekXLSX(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "week-sample.xlsx")
	f := excelize.NewFile()
	sheet := f.GetSheetName(0)
	headers := []string{"lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo", "importante", "de esta semana", "metas", "cumpleaños", "compras"}
	for i, h := range headers {
		cell, err := excelize.CoordinatesToCellName(i+1, 1)
		if err != nil {
			t.Fatal(err)
		}
		if err := f.SetCellValue(sheet, cell, h); err != nil {
			t.Fatal(err)
		}
	}
	row2 := []string{"Dentista", "Compras", "Gym", "", "", "Picnic", "", "Pagar luz", "Llamar a Ana", "Correr 3 veces", "Juan 12/03", "Leche"}
	row3 := []string{"", "", "", "", "Reunion", "", "", "", "No pasa nada", "", "Maria", "Pan"}
	for i, v := range row2 {
		cell, _ := excelize.CoordinatesToCellName(i+1, 2)
		if err := f.SetCellValue(sheet, cell, v); err != nil {
			t.Fatal(err)
		}
	}
	for i, v := range row3 {
		cell, _ := excelize.CoordinatesToCellName(i+1, 3)
		if err := f.SetCellValue(sheet, cell, v); err != nil {
			t.Fatal(err)
		}
	}
	if err := f.SaveAs(path); err != nil {
		t.Fatal(err)
	}
	if err := f.Close(); err != nil {
		t.Fatal(err)
	}

	plan, err := ImportWeek(path, "2026-W12", "cats")
	if err != nil {
		t.Fatal(err)
	}
	if plan.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("lunes: %#v", plan.Days[domain.DayLunes])
	}
	if plan.Days[domain.DayMartes][0].Text != "Compras" {
		t.Fatalf("martes: %#v", plan.Days[domain.DayMartes])
	}
	if plan.Days[domain.DayViernes][0].Text != "Reunion" {
		t.Fatalf("viernes: %#v", plan.Days[domain.DayViernes])
	}
	if plan.Important[0].Text != "Pagar luz" {
		t.Fatalf("important: %#v", plan.Important)
	}
	if plan.Goals[0].Text != "Correr 3 veces" {
		t.Fatalf("goals: %#v", plan.Goals)
	}
	if plan.Shopping[0].Text != "Leche" || plan.Shopping[1].Text != "Pan" {
		t.Fatalf("shopping: %#v", plan.Shopping)
	}
}

func TestImportWeekKeepsExtraLines(t *testing.T) {
	dir := t.TempDir()
	path := filepath.Join(dir, "extra.csv")
	var b strings.Builder
	b.WriteString("lunes,metas,compras\n")
	for i := 1; i <= 13; i++ {
		fmt.Fprintf(&b, "L%d,M%d,C%d\n", i, i, i)
	}
	if err := writeFile(path, b.String()); err != nil {
		t.Fatal(err)
	}
	plan, err := ImportWeek(path, "2026-W12", "cats")
	if err != nil {
		t.Fatal(err)
	}
	if len(plan.Days[domain.DayLunes]) != 13 {
		t.Fatalf("lunes truncated: %#v", plan.Days[domain.DayLunes])
	}
	if plan.Days[domain.DayLunes][12].Text != "L13" {
		t.Fatalf("lunes last: %#v", plan.Days[domain.DayLunes])
	}
	if len(plan.Goals) != 13 || plan.Goals[12].Text != "M13" {
		t.Fatalf("goals truncated: %#v", plan.Goals)
	}
	if len(plan.Shopping) != 13 || plan.Shopping[12].Text != "C13" {
		t.Fatalf("shopping truncated: %#v", plan.Shopping)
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
