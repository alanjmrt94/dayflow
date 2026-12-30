package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

const (
	dirMode  = 0o700
	fileMode = 0o600
)

// Store persists DayFlow data as JSON under the config directory.
type Store struct {
	Dir string
}

// DefaultDir returns the DayFlow config directory.
// Linux respeta XDG_CONFIG_HOME; si no está, usa ~/.config/dayflow.
// Windows y macOS siguen en ~/.config/dayflow para no mudar datos viejos.
func DefaultDir() (string, error) {
	if xdg := strings.TrimSpace(os.Getenv("XDG_CONFIG_HOME")); xdg != "" {
		return filepath.Join(xdg, "dayflow"), nil
	}
	home, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(home, ".config", "dayflow"), nil
}

// New creates a store rooted at dir (created if missing).
func New(dir string) (*Store, error) {
	if err := os.MkdirAll(dir, dirMode); err != nil {
		return nil, err
	}
	_ = os.Chmod(dir, dirMode)
	return &Store{Dir: dir}, nil
}

func (s *Store) confinedPath(name string) (string, error) {
	path := filepath.Join(s.Dir, name)
	rel, err := filepath.Rel(s.Dir, path)
	if err != nil {
		return "", err
	}
	if rel == ".." || len(rel) >= 3 && rel[:3] == ".."+string(filepath.Separator) {
		return "", fmt.Errorf("path escapes store dir")
	}
	return path, nil
}

func (s *Store) weekPath(weekID string) (string, error) {
	if err := domain.ValidateWeekID(weekID); err != nil {
		return "", err
	}
	return s.confinedPath(fmt.Sprintf("week-%s.json", weekID))
}

func (s *Store) monthPath(monthID string) (string, error) {
	if err := domain.ValidateMonthID(monthID); err != nil {
		return "", err
	}
	return s.confinedPath(fmt.Sprintf("month-%s.json", monthID))
}

func (s *Store) settingsPath() string {
	return filepath.Join(s.Dir, "settings.json")
}

// LoadSettings returns settings or defaults if missing.
func (s *Store) LoadSettings() (domain.Settings, error) {
	path := s.settingsPath()
	data, err := os.ReadFile(path)
	if errors.Is(err, os.ErrNotExist) {
		return domain.DefaultSettings(), nil
	}
	if err != nil {
		return domain.Settings{}, err
	}
	var settings domain.Settings
	if err := json.Unmarshal(data, &settings); err != nil {
		return domain.Settings{}, err
	}
	if settings.ThemeID == "" {
		settings.ThemeID = "minimal"
	}
	if settings.DefaultView == "" {
		settings.DefaultView = domain.ViewWeek
	}
	if settings.MarkerColor == "" {
		settings.MarkerColor = domain.MarkerRed
	}
	if settings.MarkerRedHex == "" {
		settings.MarkerRedHex = domain.DefaultMarkerRedHex
	}
	if settings.MarkerBlueHex == "" {
		settings.MarkerBlueHex = domain.DefaultMarkerBlueHex
	}
	if settings.MarkerGreenHex == "" {
		settings.MarkerGreenHex = domain.DefaultMarkerGreenHex
	}
	switch settings.DrawTool {
	case domain.ToolMarker, domain.ToolWhiteboard, domain.ToolPencil, domain.ToolEraser:
	default:
		settings.DrawTool = domain.ToolMarker
	}
	switch settings.UILanguage {
	case "es", "en":
	default:
		settings.UILanguage = "auto"
	}
	// Campo nuevo: si el JSON viejo no lo trae, default ON.
	var probe map[string]json.RawMessage
	if json.Unmarshal(data, &probe) == nil {
		if _, ok := probe["autoCapitalize"]; !ok {
			settings.AutoCapitalize = true
		}
		// Campo nuevo: JSON viejo sin guideSeen muestra la guía una vez.
		if _, ok := probe["guideSeen"]; !ok {
			settings.GuideSeen = false
		}
	}
	return settings, nil
}

// SaveSettings writes settings.json.
func (s *Store) SaveSettings(settings domain.Settings) error {
	return writeJSON(s.settingsPath(), settings)
}

// LoadWeek returns a week plan or an empty one if missing.
func (s *Store) LoadWeek(weekID, themeID string) (domain.WeekPlan, error) {
	path, err := s.weekPath(weekID)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	var plan domain.WeekPlan
	err = readJSON(path, &plan)
	if errors.Is(err, os.ErrNotExist) {
		return domain.EmptyWeek(weekID, themeID), nil
	}
	if err != nil {
		return domain.WeekPlan{}, err
	}
	plan = normalizeWeek(plan, weekID, themeID)
	return plan, nil
}

// SaveWeek writes week-YYYY-Www.json.
func (s *Store) SaveWeek(plan domain.WeekPlan) error {
	if plan.WeekID == "" {
		return fmt.Errorf("weekId is required")
	}
	path, err := s.weekPath(plan.WeekID)
	if err != nil {
		return err
	}
	return writeJSON(path, plan)
}

// LoadMonth returns a month plan or empty if missing.
func (s *Store) LoadMonth(monthID string) (domain.MonthPlan, error) {
	path, err := s.monthPath(monthID)
	if err != nil {
		return domain.MonthPlan{}, err
	}
	var plan domain.MonthPlan
	err = readJSON(path, &plan)
	if errors.Is(err, os.ErrNotExist) {
		return domain.EmptyMonth(monthID), nil
	}
	if err != nil {
		return domain.MonthPlan{}, err
	}
	if plan.MonthID == "" {
		plan.MonthID = monthID
	}
	if plan.Strokes == nil {
		plan.Strokes = []domain.MarkerStroke{}
	}
	plan.MarginNotes = domain.PadLines(plan.MarginNotes, 6)
	for i := range plan.Cells {
		plan.Cells[i].Lines = domain.PadLines(plan.Cells[i].Lines, 0)
	}
	if plan.Stickers == nil {
		plan.Stickers = []domain.Sticker{}
	}
	return plan, nil
}

// SaveMonth writes month-YYYY-MM.json.
func (s *Store) SaveMonth(plan domain.MonthPlan) error {
	if plan.MonthID == "" {
		return fmt.Errorf("monthId is required")
	}
	path, err := s.monthPath(plan.MonthID)
	if err != nil {
		return err
	}
	return writeJSON(path, plan)
}

func normalizeWeek(plan domain.WeekPlan, weekID, themeID string) domain.WeekPlan {
	if plan.WeekID == "" {
		plan.WeekID = weekID
	}
	if plan.ThemeID == "" {
		plan.ThemeID = themeID
	}
	if plan.Days == nil {
		plan.Days = map[domain.DayName]domain.LineList{}
	}
	for _, d := range domain.AllDays() {
		plan.Days[d] = domain.PadLines(plan.Days[d], 6)
	}
	plan.Important = domain.PadLines(plan.Important, 8)
	plan.MustDo = domain.PadLines(plan.MustDo, 4)
	plan.Birthdays = domain.PadLines(plan.Birthdays, 4)
	plan.Notes = domain.PadLines(plan.Notes, 4)
	plan.Goals = padChecks(plan.Goals, 4)
	plan.Shopping = padChecks(plan.Shopping, 12)
	plan.DontForget = padChecks(plan.DontForget, 4)
	if plan.Strokes == nil {
		plan.Strokes = []domain.MarkerStroke{}
	}
	if plan.Stickers == nil {
		plan.Stickers = []domain.Sticker{}
	}
	return plan
}

// padChecks ensures at least n entries without truncating extras.
func padChecks(in []domain.ChecklistItem, n int) []domain.ChecklistItem {
	if len(in) >= n {
		out := make([]domain.ChecklistItem, len(in))
		copy(out, in)
		for i := range out {
			if out[i].ID == "" {
				out[i].ID = domain.NewLineID()
			}
		}
		return out
	}
	out := make([]domain.ChecklistItem, n)
	copy(out, in)
	for i := range out {
		if out[i].ID == "" {
			out[i].ID = domain.NewLineID()
		}
	}
	return out
}

func readJSON(path string, dest any) error {
	data, err := os.ReadFile(path)
	if err != nil {
		return err
	}
	return json.Unmarshal(data, dest)
}

func writeJSON(path string, v any) error {
	data, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return err
	}
	dir := filepath.Dir(path)
	tmp, err := os.CreateTemp(dir, ".dayflow-*.tmp")
	if err != nil {
		return err
	}
	tmpName := tmp.Name()
	ok := false
	defer func() {
		if !ok {
			_ = os.Remove(tmpName)
		}
	}()
	if err := tmp.Chmod(fileMode); err != nil {
		_ = tmp.Close()
		return err
	}
	if _, err := tmp.Write(data); err != nil {
		_ = tmp.Close()
		return err
	}
	if err := tmp.Sync(); err != nil {
		_ = tmp.Close()
		return err
	}
	if err := tmp.Close(); err != nil {
		return err
	}
	if err := os.Rename(tmpName, path); err != nil {
		return err
	}
	ok = true
	_ = os.Chmod(path, fileMode)
	return nil
}
