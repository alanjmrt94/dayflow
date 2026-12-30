package app

import (
	"context"
	"fmt"
	"os"
	"os/signal"
	"sync"
	"syscall"
	"time"

	"github.com/alanjmrt94/dayflow/internal/domain"
	"github.com/alanjmrt94/dayflow/internal/i18n"
	excelimport "github.com/alanjmrt94/dayflow/internal/import/excel"
	"github.com/alanjmrt94/dayflow/internal/store"
	"github.com/alanjmrt94/dayflow/internal/themes"
	"github.com/wailsapp/wails/v2/pkg/runtime"
)

const (
	defaultWindowWidth  = 1180
	defaultWindowHeight = 780
	minWindowWidth      = 720
	minWindowHeight     = 480
)

// App exposes Wails bindings for DayFlow.
type App struct {
	ctx       context.Context
	root      *store.Store
	store     *store.Store
	trayEnd   func()
	quitting  bool
	flushMu   sync.Mutex
	flushDone chan struct{}
}

// New constructs the application with the default config directory.
func New() (*App, error) {
	dir, err := store.DefaultDir()
	if err != nil {
		return nil, err
	}
	root, err := store.New(dir)
	if err != nil {
		return nil, err
	}
	if err := root.MigrateLegacy(); err != nil {
		return nil, err
	}
	idx, err := root.LoadProfiles()
	if err != nil {
		return nil, err
	}
	st, err := root.UseProfile(idx.Active)
	if err != nil {
		return nil, err
	}
	return &App{root: root, store: st, flushDone: make(chan struct{}, 1)}, nil
}

// Startup is called by Wails on application start.
func (a *App) Startup(ctx context.Context) {
	a.ctx = ctx
	runtime.EventsOn(ctx, "dayflow:flushed", func(_ ...interface{}) {
		select {
		case a.flushDone <- struct{}{}:
		default:
		}
	})
	a.watchQuitSignals()
	a.startTray()
	a.restoreWindowSize()
}

// watchQuitSignals marca salida real en Ctrl+C / SIGTERM (Wails también los escucha).
func (a *App) watchQuitSignals() {
	ch := make(chan os.Signal, 1)
	signal.Notify(ch, os.Interrupt, syscall.SIGTERM)
	go func() {
		<-ch
		a.quitting = true
		a.requestFrontendFlush()
		if a.ctx != nil {
			runtime.Quit(a.ctx)
		}
	}()
}

// Shutdown limpia la bandeja. El flush ya ocurrió en BeforeClose / señales.
func (a *App) Shutdown(ctx context.Context) {
	_ = ctx
	a.stopTray()
}

func (a *App) restoreWindowSize() {
	settings, err := a.store.LoadSettings()
	if err != nil || a.ctx == nil {
		return
	}
	w, h := settings.WindowWidth, settings.WindowHeight
	if w < minWindowWidth {
		w = defaultWindowWidth
	}
	if h < minWindowHeight {
		h = defaultWindowHeight
	}
	if w == defaultWindowWidth && h == defaultWindowHeight {
		return
	}
	runtime.WindowSetSize(a.ctx, w, h)
}

// ListThemes returns the theme catalog.
func (a *App) ListThemes() []domain.ThemeInfo {
	return themes.Catalog()
}

// SystemLanguage returns the OS UI language as es|en.
func (a *App) SystemLanguage() string {
	return i18n.DetectOSLanguage()
}

// GetSettings loads user settings.
func (a *App) GetSettings() (domain.Settings, error) {
	return a.store.LoadSettings()
}

// SaveSettings persists user settings.
func (a *App) SaveSettings(settings domain.Settings) error {
	if settings.ThemeID != "" && !themes.Valid(settings.ThemeID) {
		return fmt.Errorf("unknown theme: %s", settings.ThemeID)
	}
	// El almanaque de la abuela solo vale con el easter egg activo.
	if settings.ThemeID == "grandma" && !settings.GrandmaAlmanac {
		settings.ThemeID = "minimal"
	}
	switch settings.UILanguage {
	case "es", "en":
	default:
		settings.UILanguage = "auto"
	}
	return a.store.SaveSettings(settings)
}

// CurrentWeekID returns the ISO week id for today.
func (a *App) CurrentWeekID() string {
	return domain.WeekIDFromTime(time.Now())
}

// CurrentMonthID returns YYYY-MM for today.
func (a *App) CurrentMonthID() string {
	return domain.MonthIDFromTime(time.Now())
}

// GetWeek loads a week plan (empty template if new).
func (a *App) GetWeek(weekID string) (domain.WeekPlan, error) {
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	settings, err := a.store.LoadSettings()
	if err != nil {
		return domain.WeekPlan{}, err
	}
	plan, err := a.store.LoadWeek(weekID, settings.ThemeID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	items, berr := a.store.LoadBirthdays()
	if berr == nil {
		plan = store.ApplyBirthdaysToWeek(plan, items)
	}
	return plan, nil
}

// SaveWeek persists a week plan.
func (a *App) SaveWeek(plan domain.WeekPlan) error {
	if err := a.store.SaveWeek(plan); err != nil {
		return err
	}
	_ = a.store.UpsertBirthdaysFromWeek(plan)
	return nil
}

// GetMonth loads a month plan.
func (a *App) GetMonth(monthID string) (domain.MonthPlan, error) {
	if monthID == "" {
		monthID = a.CurrentMonthID()
	}
	return a.store.LoadMonth(monthID)
}

// SaveMonth persists a month plan.
func (a *App) SaveMonth(plan domain.MonthPlan) error {
	return a.store.SaveMonth(plan)
}

// ShiftWeek returns weekID shifted by delta weeks (−1 / +1).
func (a *App) ShiftWeek(weekID string, delta int) (string, error) {
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	return domain.ShiftWeekID(weekID, delta)
}

// ShiftMonth returns monthID shifted by delta months.
func (a *App) ShiftMonth(monthID string, delta int) (string, error) {
	if monthID == "" {
		monthID = a.CurrentMonthID()
	}
	return domain.ShiftMonthID(monthID, delta)
}

// ConfigDir returns the on-disk config path (for diagnostics).
func (a *App) ConfigDir() string {
	return a.store.Dir
}

// importWeekFromFile carga un CSV/XLSX en la semana dada (o la actual si viene vacía).
// No se exporta: la UI tiene que pasar por ImportWeekDialog.
func (a *App) importWeekFromFile(path, weekID string) (domain.WeekPlan, error) {
	if path == "" {
		return domain.WeekPlan{}, fmt.Errorf("ruta vacía")
	}
	if weekID == "" {
		weekID = a.CurrentWeekID()
	}
	settings, err := a.store.LoadSettings()
	if err != nil {
		return domain.WeekPlan{}, err
	}
	plan, err := excelimport.ImportWeek(path, weekID, settings.ThemeID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	// Conservar trazos ya dibujados en esa semana, si existían.
	existing, loadErr := a.store.LoadWeek(weekID, settings.ThemeID)
	if loadErr == nil && len(existing.Strokes) > 0 {
		plan.Strokes = existing.Strokes
	}
	return plan, nil
}

// ImportWeekDialog opens a file picker and imports the selected CSV/XLSX.
// Returns an empty WeekPlan and nil error if the user cancels.
func (a *App) ImportWeekDialog(weekID string) (domain.WeekPlan, error) {
	if a.ctx == nil {
		return domain.WeekPlan{}, fmt.Errorf("aplicación no iniciada")
	}
	path, err := runtime.OpenFileDialog(a.ctx, runtime.OpenDialogOptions{
		Title: "Adjuntar plan de la semana",
		Filters: []runtime.FileFilter{
			{DisplayName: "Plan (*.csv, *.xlsx)", Pattern: "*.csv;*.xlsx"},
		},
	})
	if err != nil {
		return domain.WeekPlan{}, err
	}
	if path == "" {
		return domain.WeekPlan{}, nil
	}
	return a.importWeekFromFile(path, weekID)
}
