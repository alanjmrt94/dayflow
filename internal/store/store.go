package store

import (
	"encoding/json"
	"errors"
	"fmt"
	"os"
	"path/filepath"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

// Store persists DayFlow data as JSON under ~/.config/dayflow.
type Store struct {
	Dir string
}

// DefaultDir returns ~/.config/dayflow.
func DefaultDir() (string, error) {
	home, err := os.UserHomeDir()
	if err != nil {
		return "", err
	}
	return filepath.Join(home, ".config", "dayflow"), nil
}

// New creates a store rooted at dir (created if missing).
func New(dir string) (*Store, error) {
	if err := os.MkdirAll(dir, 0o755); err != nil {
		return nil, err
	}
	return &Store{Dir: dir}, nil
}

func (s *Store) weekPath(weekID string) string {
	return filepath.Join(s.Dir, fmt.Sprintf("week-%s.json", weekID))
}

func (s *Store) monthPath(monthID string) string {
	return filepath.Join(s.Dir, fmt.Sprintf("month-%s.json", monthID))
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
	var plan domain.WeekPlan
	err := readJSON(s.weekPath(weekID), &plan)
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
	return writeJSON(s.weekPath(plan.WeekID), plan)
}

// LoadMonth returns a month plan or empty if missing.
func (s *Store) LoadMonth(monthID string) (domain.MonthPlan, error) {
	var plan domain.MonthPlan
	err := readJSON(s.monthPath(monthID), &plan)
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
	if plan.MarginNotes == nil {
		plan.MarginNotes = make([]string, 6)
	}
	return plan, nil
}

// SaveMonth writes month-YYYY-MM.json.
func (s *Store) SaveMonth(plan domain.MonthPlan) error {
	if plan.MonthID == "" {
		return fmt.Errorf("monthId is required")
	}
	return writeJSON(s.monthPath(plan.MonthID), plan)
}

func normalizeWeek(plan domain.WeekPlan, weekID, themeID string) domain.WeekPlan {
	if plan.WeekID == "" {
		plan.WeekID = weekID
	}
	if plan.ThemeID == "" {
		plan.ThemeID = themeID
	}
	if plan.Days == nil {
		plan.Days = map[domain.DayName][]string{}
	}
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

// padStrings ensures at least n entries without truncating extras.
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

// padChecks ensures at least n entries without truncating extras.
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
	tmp := path + ".tmp"
	if err := os.WriteFile(tmp, data, 0o644); err != nil {
		return err
	}
	return os.Rename(tmp, path)
}
