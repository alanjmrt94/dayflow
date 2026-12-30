package export

import (
	"path/filepath"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
	excelimport "github.com/alanjmrt94/dayflow/internal/import/excel"
)

func TestWeekRoundTripCSV(t *testing.T) {
	plan := domain.EmptyWeek("2026-W12", "cats")
	plan.Days[domain.DayLunes][0] = domain.NewLine("Dentista")
	plan.Important[0] = domain.NewLine("Pagar luz")
	path := filepath.Join(t.TempDir(), "week.csv")
	if err := WriteWeek(path, plan); err != nil {
		t.Fatal(err)
	}
	got, err := excelimport.ImportWeek(path, "2026-W12", "cats")
	if err != nil {
		t.Fatal(err)
	}
	if got.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("%#v", got.Days[domain.DayLunes])
	}
	if got.Important[0].Text != "Pagar luz" {
		t.Fatalf("%#v", got.Important)
	}
}
