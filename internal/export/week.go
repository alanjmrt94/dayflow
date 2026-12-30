package export

import (
	"encoding/csv"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
	"github.com/xuri/excelize/v2"
)

var weekHeaders = []string{
	"lunes", "martes", "miercoles", "jueves", "viernes", "sabado", "domingo",
	"importante", "de esta semana", "metas", "cumpleaños", "compras", "notas", "no olvidar",
}

// WeekRows builds the inverse of the week import sheet.
func WeekRows(plan domain.WeekPlan) [][]string {
	cols := [][]string{
		plan.Days[domain.DayLunes].Texts(),
		plan.Days[domain.DayMartes].Texts(),
		plan.Days[domain.DayMiercoles].Texts(),
		plan.Days[domain.DayJueves].Texts(),
		plan.Days[domain.DayViernes].Texts(),
		plan.Days[domain.DaySabado].Texts(),
		plan.Days[domain.DayDomingo].Texts(),
		plan.Important.Texts(),
		plan.MustDo.Texts(),
		checkTexts(plan.Goals),
		plan.Birthdays.Texts(),
		checkTexts(plan.Shopping),
		plan.Notes.Texts(),
		checkTexts(plan.DontForget),
	}
	max := 1
	for _, c := range cols {
		if len(c) > max {
			max = len(c)
		}
	}
	rows := make([][]string, 0, max+1)
	rows = append(rows, weekHeaders)
	for i := 0; i < max; i++ {
		row := make([]string, len(cols))
		empty := true
		for c, col := range cols {
			if i < len(col) {
				row[c] = col[i]
				if strings.TrimSpace(col[i]) != "" {
					empty = false
				}
			}
		}
		if !empty {
			rows = append(rows, row)
		}
	}
	return rows
}

func checkTexts(items []domain.ChecklistItem) []string {
	out := make([]string, len(items))
	for i, item := range items {
		out[i] = item.Text
	}
	return out
}

// WriteWeek saves CSV or XLSX according to the extension.
func WriteWeek(path string, plan domain.WeekPlan) error {
	ext := strings.ToLower(filepath.Ext(path))
	switch ext {
	case ".csv":
		return writeCSV(path, WeekRows(plan))
	case ".xlsx":
		return writeXLSX(path, WeekRows(plan))
	default:
		return fmt.Errorf("formato no soportado %q (usar .csv o .xlsx)", ext)
	}
}

func writeCSV(path string, rows [][]string) error {
	f, err := os.OpenFile(path, os.O_CREATE|os.O_TRUNC|os.O_WRONLY, 0o600)
	if err != nil {
		return err
	}
	defer f.Close()
	w := csv.NewWriter(f)
	if err := w.WriteAll(rows); err != nil {
		return err
	}
	return w.Error()
}

func writeXLSX(path string, rows [][]string) error {
	f := excelize.NewFile()
	sheet := f.GetSheetName(0)
	for r, row := range rows {
		for c, val := range row {
			cell, err := excelize.CoordinatesToCellName(c+1, r+1)
			if err != nil {
				return err
			}
			if err := f.SetCellValue(sheet, cell, val); err != nil {
				return err
			}
		}
	}
	return f.SaveAs(path)
}
