package app

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
	"github.com/alanjmrt94/dayflow/internal/export"
	"github.com/alanjmrt94/dayflow/internal/ics"
	excelimport "github.com/alanjmrt94/dayflow/internal/import/excel"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

// ListProfiles returns local households.
func (a *App) ListProfiles() (domain.ProfileIndex, error) {
	return a.root.LoadProfiles()
}

// AddProfile creates a household and switches to it.
func (a *App) AddProfile(name string) (domain.ProfileIndex, error) {
	idx, err := a.root.AddProfile(name)
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	st, err := a.root.UseProfile(idx.Active)
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	a.store = st
	return idx, nil
}

// SwitchProfile changes the active household.
func (a *App) SwitchProfile(id string) (domain.ProfileIndex, error) {
	idx, err := a.root.SetActiveProfile(id)
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	st, err := a.root.UseProfile(idx.Active)
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	a.store = st
	return idx, nil
}

// ListBirthdays returns the yearly archive.
func (a *App) ListBirthdays() ([]domain.Birthday, error) {
	return a.store.LoadBirthdays()
}

// ToggleBirthdayCheck marks or clears the current year.
func (a *App) ToggleBirthdayCheck(id string, year int) ([]domain.Birthday, error) {
	items, err := a.store.LoadBirthdays()
	if err != nil {
		return nil, err
	}
	for i := range items {
		if items[i].ID != id {
			continue
		}
		if items[i].CheckedYear == year {
			items[i].CheckedYear = 0
		} else {
			items[i].CheckedYear = year
		}
	}
	if err := a.store.SaveBirthdays(items); err != nil {
		return nil, err
	}
	return items, nil
}

// SaveWeekTemplate stores the visible week as a named template.
func (a *App) SaveWeekTemplate(name string, plan domain.WeekPlan) error {
	return a.store.SaveWeekTemplate(name, plan)
}

// ListWeekTemplates returns saved template ids.
func (a *App) ListWeekTemplates() ([]string, error) {
	return a.store.ListWeekTemplates()
}

// ApplyWeekTemplate loads a template onto weekID and keeps current strokes.
func (a *App) ApplyWeekTemplate(name, weekID string) (domain.WeekPlan, error) {
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	settings, err := a.store.LoadSettings()
	if err != nil {
		return domain.WeekPlan{}, err
	}
	plan, err := a.store.LoadWeekTemplate(name, weekID, settings.ThemeID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	existing, loadErr := a.store.LoadWeek(weekID, settings.ThemeID)
	if loadErr == nil {
		plan.Strokes = existing.Strokes
		plan.Stickers = existing.Stickers
	}
	return plan, nil
}

// ExportWeekDialog saves the current week as CSV or XLSX.
func (a *App) ExportWeekDialog(plan domain.WeekPlan) (string, error) {
	if a.ctx == nil {
		return "", fmt.Errorf("aplicación no iniciada")
	}
	path, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title:           "Exportar plan de la semana",
		DefaultFilename: "semana-" + plan.WeekID + ".csv",
		Filters: []runtime.FileFilter{
			{DisplayName: "CSV (*.csv)", Pattern: "*.csv"},
			{DisplayName: "Excel (*.xlsx)", Pattern: "*.xlsx"},
		},
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}
	if filepath.Ext(path) == "" {
		path += ".csv"
	}
	if err := export.WriteWeek(path, plan); err != nil {
		return "", err
	}
	return path, nil
}

// ImportMonthDialog imports a month sheet.
func (a *App) ImportMonthDialog(monthID string) (domain.MonthPlan, error) {
	if a.ctx == nil {
		return domain.MonthPlan{}, fmt.Errorf("aplicación no iniciada")
	}
	if monthID == "" {
		monthID = a.CurrentMonthID()
	}
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Adjuntar plan del mes",
		Filters: []runtime.FileFilter{
			{DisplayName: "Plan (*.csv, *.xlsx)", Pattern: "*.csv;*.xlsx"},
		},
	})
	if err != nil {
		return domain.MonthPlan{}, err
	}
	if path == "" {
		return domain.MonthPlan{}, nil
	}
	plan, err := excelimport.ImportMonth(path, monthID)
	if err != nil {
		return domain.MonthPlan{}, err
	}
	existing, loadErr := a.store.LoadMonth(monthID)
	if loadErr == nil {
		plan.Strokes = existing.Strokes
		plan.Stickers = existing.Stickers
	}
	return plan, nil
}

// ExportICSDialog writes week day lines as an ICS file.
func (a *App) ExportICSDialog(plan domain.WeekPlan) (string, error) {
	if a.ctx == nil {
		return "", fmt.Errorf("aplicación no iniciada")
	}
	path, err := runtime.SaveFileDialog(a.ctx, runtime.SaveDialogOptions{
		Title:           "Exportar calendario ICS",
		DefaultFilename: "dayflow-" + plan.WeekID + ".ics",
		Filters: []runtime.FileFilter{
			{DisplayName: "Calendario (*.ics)", Pattern: "*.ics"},
		},
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}
	body, err := ics.ExportWeek(plan)
	if err != nil {
		return "", err
	}
	if err := os.WriteFile(path, []byte(body), 0o600); err != nil {
		return "", err
	}
	return path, nil
}

// ImportICSDialog loads a local ICS file onto the week.
func (a *App) ImportICSDialog(weekID string) (domain.WeekPlan, error) {
	if a.ctx == nil {
		return domain.WeekPlan{}, fmt.Errorf("aplicación no iniciada")
	}
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Importar calendario ICS",
		Filters: []runtime.FileFilter{
			{DisplayName: "Calendario (*.ics)", Pattern: "*.ics"},
		},
	})
	if err != nil {
		return domain.WeekPlan{}, err
	}
	if path == "" {
		return domain.WeekPlan{}, nil
	}
	f, err := os.Open(path)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	defer f.Close()
	events, err := ics.Parse(f)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	settings, err := a.store.LoadSettings()
	if err != nil {
		return domain.WeekPlan{}, err
	}
	plan, err := a.store.LoadWeek(weekID, settings.ThemeID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	return ics.ApplyWeek(plan, events), nil
}

// PullCalendarHTTPS downloads the saved ICS URL and merges events into the week.
func (a *App) PullCalendarHTTPS(weekID string) (domain.WeekPlan, error) {
	settings, err := a.store.LoadSettings()
	if err != nil {
		return domain.WeekPlan{}, err
	}
	url := strings.TrimSpace(settings.CalendarICSURL)
	if url == "" {
		return domain.WeekPlan{}, fmt.Errorf("no hay URL de calendario")
	}
	events, err := ics.FetchHTTPS(url)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	plan, err := a.store.LoadWeek(weekID, settings.ThemeID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	return ics.ApplyWeek(plan, events), nil
}

// ImportStickerDialog copies a local image into the profile stickers folder.
func (a *App) ImportStickerDialog() (string, error) {
	if a.ctx == nil {
		return "", fmt.Errorf("aplicación no iniciada")
	}
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Agregar sticker",
		Filters: []runtime.FileFilter{
			{DisplayName: "Imagen (*.png, *.jpg, *.webp)", Pattern: "*.png;*.jpg;*.jpeg;*.webp"},
		},
	})
	if err != nil {
		return "", err
	}
	if path == "" {
		return "", nil
	}
	info, err := os.Stat(path)
	if err != nil {
		return "", err
	}
	if info.Size() > 4<<20 {
		return "", fmt.Errorf("la imagen supera 4 MiB")
	}
	dir := filepath.Join(a.store.Dir, "stickers")
	if err := os.MkdirAll(dir, 0o700); err != nil {
		return "", err
	}
	name := domain.NewLineID() + strings.ToLower(filepath.Ext(path))
	dst := filepath.Join(dir, name)
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	if err := os.WriteFile(dst, data, 0o600); err != nil {
		return "", err
	}
	return name, nil
}

// StickerDataURL returns a sticker as a data URL for the board.
func (a *App) StickerDataURL(name string) (string, error) {
	name = filepath.Base(name)
	if name == "." || name == string(filepath.Separator) {
		return "", fmt.Errorf("sticker inválido")
	}
	path := filepath.Join(a.store.Dir, "stickers", name)
	data, err := os.ReadFile(path)
	if err != nil {
		return "", err
	}
	mime := "image/png"
	switch strings.ToLower(filepath.Ext(name)) {
	case ".jpg", ".jpeg":
		mime = "image/jpeg"
	case ".webp":
		mime = "image/webp"
	}
	return "data:" + mime + ";base64," + encodeB64(data), nil
}

// SetFridgeMode toggles a soft kiosk fullscreen.
func (a *App) SetFridgeMode(enabled bool) error {
	if a.ctx == nil {
		return nil
	}
	if enabled {
		runtime.WindowFullscreen(a.ctx)
	} else {
		runtime.WindowUnfullscreen(a.ctx)
	}
	return nil
}
