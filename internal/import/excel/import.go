package excel

import (
	"encoding/csv"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
	"github.com/xuri/excelize/v2"
)

// ImportWeek loads a CSV or XLSX file into a WeekPlan for the given IDs.
// Unknown columns are ignored. Empty cells are skipped.
func ImportWeek(path, weekID, themeID string) (domain.WeekPlan, error) {
	if weekID == "" {
		return domain.WeekPlan{}, fmt.Errorf("weekId is required")
	}
	if themeID == "" {
		themeID = "minimal"
	}
	plan := domain.EmptyWeek(weekID, themeID)
	// Vaciar slices rellenados: appendCell acumula; padPlan completa el mínimo.
	for _, d := range domain.AllDays() {
		plan.Days[d] = nil
	}
	plan.Important = nil
	plan.MustDo = nil
	plan.Birthdays = nil
	plan.Notes = nil
	plan.Goals = nil
	plan.Shopping = nil
	plan.DontForget = nil

	if info, statErr := os.Stat(path); statErr != nil {
		return domain.WeekPlan{}, statErr
	} else if info.Size() > 8<<20 {
		return domain.WeekPlan{}, fmt.Errorf("el archivo supera 8 MiB")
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
		return domain.WeekPlan{}, fmt.Errorf("formato no soportado %q (usar .csv o .xlsx)", ext)
	}
	if err != nil {
		return domain.WeekPlan{}, err
	}
	if len(rows) == 0 {
		return plan, nil
	}

	headers := rows[0]
	cols := make([]columnRef, len(headers))
	for i, h := range headers {
		cols[i] = mapHeader(h)
	}

	for _, row := range rows[1:] {
		for i, cell := range row {
			if i >= len(cols) {
				break
			}
			val := strings.TrimSpace(cell)
			if val == "" || cols[i].kind == colUnknown {
				continue
			}
			appendCell(&plan, cols[i], val)
		}
	}
	return padPlan(plan), nil
}

func readCSV(path string) ([][]string, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, fmt.Errorf("abrir csv: %w", err)
	}
	defer f.Close()

	r := csv.NewReader(f)
	r.Comma = detectComma(path)
	r.LazyQuotes = true
	r.FieldsPerRecord = -1
	rows, err := r.ReadAll()
	if err != nil {
		return nil, fmt.Errorf("leer csv: %w", err)
	}
	return rows, nil
}

func detectComma(path string) rune {
	f, err := os.Open(path)
	if err != nil {
		return ','
	}
	defer f.Close()
	buf := make([]byte, 4096)
	n, _ := f.Read(buf)
	if n == 0 {
		return ','
	}
	// Peek first line for ; vs ,
	line := string(buf[:n])
	if i := strings.IndexAny(line, "\r\n"); i >= 0 {
		line = line[:i]
	}
	semi := strings.Count(line, ";")
	comma := strings.Count(line, ",")
	if semi > comma {
		return ';'
	}
	return ','
}

func readXLSX(path string) ([][]string, error) {
	f, err := excelize.OpenFile(path)
	if err != nil {
		return nil, fmt.Errorf("abrir xlsx: %w", err)
	}
	defer f.Close()

	sheets := f.GetSheetList()
	if len(sheets) == 0 {
		return nil, fmt.Errorf("xlsx sin hojas")
	}
	rows, err := f.GetRows(sheets[0])
	if err != nil {
		return nil, fmt.Errorf("leer hoja: %w", err)
	}
	return rows, nil
}

func appendCell(plan *domain.WeekPlan, col columnRef, val string) {
	switch col.kind {
	case colDay:
		plan.Days[col.day] = append(plan.Days[col.day], val)
	case colImportant:
		plan.Important = append(plan.Important, val)
	case colMustDo:
		plan.MustDo = append(plan.MustDo, val)
	case colGoals:
		plan.Goals = append(plan.Goals, domain.ChecklistItem{Text: val})
	case colBirthdays:
		plan.Birthdays = append(plan.Birthdays, val)
	case colShopping:
		plan.Shopping = append(plan.Shopping, domain.ChecklistItem{Text: val})
	case colNotes:
		plan.Notes = append(plan.Notes, val)
	case colDontForget:
		plan.DontForget = append(plan.DontForget, domain.ChecklistItem{Text: val})
	}
}

func padPlan(plan domain.WeekPlan) domain.WeekPlan {
	for _, d := range domain.AllDays() {
		plan.Days[d] = padStrings(plan.Days[d], 6)
	}
	plan.Important = padStrings(plan.Important, 8)
	plan.MustDo = padStrings(plan.MustDo, 4)
	plan.Birthdays = padStrings(plan.Birthdays, 4)
	plan.Notes = padStrings(plan.Notes, 4)
	plan.Goals = padChecks(plan.Goals, 4)
	plan.Shopping = padChecks(plan.Shopping, 12)
	plan.DontForget = padChecks(plan.DontForget, 4)
	if plan.Strokes == nil {
		plan.Strokes = []domain.MarkerStroke{}
	}
	return plan
}

// padStrings completa hasta n entradas y conserva las extra.
func padStrings(in []string, n int) []string {
	if len(in) >= n {
		out := make([]string, len(in))
		copy(out, in)
		return out
	}
	out := make([]string, n)
	copy(out, in)
	return out
}

// padChecks completa hasta n ítems y conserva los extra.
func padChecks(in []domain.ChecklistItem, n int) []domain.ChecklistItem {
	if len(in) >= n {
		out := make([]domain.ChecklistItem, len(in))
		copy(out, in)
		return out
	}
	out := make([]domain.ChecklistItem, n)
	copy(out, in)
	return out
}
