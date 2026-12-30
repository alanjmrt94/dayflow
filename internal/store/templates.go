package store

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func (s *Store) templatesDir() string {
	return filepath.Join(s.Dir, "templates")
}

func templateName(name string) (string, error) {
	name = strings.TrimSpace(name)
	if name == "" {
		return "", fmt.Errorf("nombre de plantilla vacío")
	}
	safe := domain.SlugProfile(name)
	if err := domain.ValidateProfileID(safe); err != nil {
		return "", err
	}
	return safe, nil
}

// SaveWeekTemplate stores the current week text as a reusable template.
func (s *Store) SaveWeekTemplate(name string, plan domain.WeekPlan) error {
	id, err := templateName(name)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(s.templatesDir(), dirMode); err != nil {
		return err
	}
	plan.Strokes = []domain.MarkerStroke{}
	plan.Stickers = []domain.Sticker{}
	return writeJSON(filepath.Join(s.templatesDir(), id+".json"), plan)
}

// ListWeekTemplates returns template ids.
func (s *Store) ListWeekTemplates() ([]string, error) {
	entries, err := os.ReadDir(s.templatesDir())
	if os.IsNotExist(err) {
		return []string{}, nil
	}
	if err != nil {
		return nil, err
	}
	var out []string
	for _, e := range entries {
		if e.IsDir() || !strings.HasSuffix(e.Name(), ".json") {
			continue
		}
		out = append(out, strings.TrimSuffix(e.Name(), ".json"))
	}
	return out, nil
}

// LoadWeekTemplate reads a template and stamps the target week id.
func (s *Store) LoadWeekTemplate(name, weekID, themeID string) (domain.WeekPlan, error) {
	id, err := templateName(name)
	if err != nil {
		return domain.WeekPlan{}, err
	}
	var plan domain.WeekPlan
	if err := readJSON(filepath.Join(s.templatesDir(), id+".json"), &plan); err != nil {
		return domain.WeekPlan{}, err
	}
	plan.WeekID = weekID
	if plan.ThemeID == "" {
		plan.ThemeID = themeID
	}
	return normalizeWeek(plan, weekID, themeID), nil
}
