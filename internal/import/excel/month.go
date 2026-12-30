package excel

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

// ImportMonth loads CSV/XLSX into a MonthPlan.
// Columns: fecha|date, notas|lines|notas del dia, and optional margen.
func ImportMonth(path, monthID string) (domain.MonthPlan, error) {
	if err := domain.ValidateMonthID(monthID); err != nil {
		return domain.MonthPlan{}, err
	}
	if info, err := os.Stat(path); err != nil {
		return domain.MonthPlan{}, err
	} else if info.Size() > 8<<20 {
		return domain.MonthPlan{}, fmt.Errorf("el archivo supera 8 MiB")
	}
	ext := strings.ToLower(filepath.Ext(path))
	var rows [][]string
	var err error
	switch ext {
	case ".csv":
		rows, err = readCSV(path)
	case ".xlsx":
		rows, err = readXLSX(path)
	default:
		return domain.MonthPlan{}, fmt.Errorf("formato no soportado %q (usar .csv o .xlsx)", ext)
	}
	if err != nil {
		return domain.MonthPlan{}, err
	}
	plan := domain.EmptyMonth(monthID)
	if len(rows) == 0 {
		return plan, nil
	}
	dateCol, lineCol, marginCol := -1, -1, -1
	for i, h := range rows[0] {
		switch normalizeHeader(h) {
		case "fecha", "date", "dia", "day":
			dateCol = i
		case "notas", "notes", "nota", "lines", "texto":
			lineCol = i
		case "margen", "margin", "margin notes", "notas margen":
			marginCol = i
		}
	}
	if dateCol < 0 || lineCol < 0 {
		return domain.MonthPlan{}, fmt.Errorf("el mes necesita columnas fecha y notas")
	}
	byDate := map[string]domain.LineList{}
	var margin domain.LineList
	for _, row := range rows[1:] {
		if dateCol < len(row) && lineCol < len(row) {
			date := strings.TrimSpace(row[dateCol])
			text := strings.TrimSpace(row[lineCol])
			if date != "" && text != "" {
				if !strings.HasPrefix(date, monthID) {
					if len(date) == 2 {
						date = monthID + "-" + date
					}
				}
				byDate[date] = append(byDate[date], domain.NewLine(text))
			}
		}
		if marginCol >= 0 && marginCol < len(row) {
			text := strings.TrimSpace(row[marginCol])
			if text != "" {
				margin = append(margin, domain.NewLine(text))
			}
		}
	}
	for date, lines := range byDate {
		plan.Cells = append(plan.Cells, domain.MonthCell{Date: date, Lines: lines})
	}
	if len(margin) > 0 {
		plan.MarginNotes = domain.PadLines(margin, 6)
	}
	return plan, nil
}
