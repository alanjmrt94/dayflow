package excel

import (
	"os"
	"path/filepath"
	"testing"
)

func TestImportMonthCSV(t *testing.T) {
	path := filepath.Join(t.TempDir(), "month.csv")
	content := "fecha,notas,margen\n2026-03-16,Dentista,Vacaciones\n2026-03-17,Gym,\n"
	if err := os.WriteFile(path, []byte(content), 0o600); err != nil {
		t.Fatal(err)
	}
	plan, err := ImportMonth(path, "2026-03")
	if err != nil {
		t.Fatal(err)
	}
	if len(plan.Cells) != 2 {
		t.Fatalf("cells %#v", plan.Cells)
	}
	if plan.MarginNotes[0].Text != "Vacaciones" {
		t.Fatalf("margin %#v", plan.MarginNotes)
	}
}
