package store

import (
	"fmt"
	"os"
	"path/filepath"
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func (s *Store) profilesPath() string {
	return filepath.Join(s.Dir, "profiles.json")
}

func (s *Store) profileDir(id string) (string, error) {
	if err := domain.ValidateProfileID(id); err != nil {
		return "", err
	}
	return s.confinedPath(filepath.Join("profiles", id))
}

// RootDir is the DayFlow config root (profiles live under it).
func (s *Store) RootDir() string {
	return s.Dir
}

// MigrateLegacy moves week/month JSON from the root into profiles/casa.
func (s *Store) MigrateLegacy() error {
	idx, err := s.LoadProfiles()
	if err != nil {
		return err
	}
	casa, err := s.profileDir(domain.DefaultProfile().ID)
	if err != nil {
		return err
	}
	if err := os.MkdirAll(casa, dirMode); err != nil {
		return err
	}
	entries, err := os.ReadDir(s.Dir)
	if err != nil {
		return err
	}
	moved := false
	for _, e := range entries {
		name := e.Name()
		if e.IsDir() {
			continue
		}
		if strings.HasPrefix(name, "week-") || strings.HasPrefix(name, "month-") || name == "settings.json" || name == "birthdays.json" {
			src := filepath.Join(s.Dir, name)
			dst := filepath.Join(casa, name)
			if _, err := os.Stat(dst); err == nil {
				continue
			}
			if err := os.Rename(src, dst); err != nil {
				return fmt.Errorf("migrar %s: %w", name, err)
			}
			moved = true
		}
	}
	if len(idx.Profiles) == 0 {
		idx.Profiles = []domain.Profile{domain.DefaultProfile()}
		idx.Active = domain.DefaultProfile().ID
		return s.SaveProfiles(idx)
	}
	if moved && idx.Active == "" {
		idx.Active = domain.DefaultProfile().ID
		return s.SaveProfiles(idx)
	}
	return nil
}

// LoadProfiles returns the household index.
func (s *Store) LoadProfiles() (domain.ProfileIndex, error) {
	var idx domain.ProfileIndex
	err := readJSON(s.profilesPath(), &idx)
	if os.IsNotExist(err) {
		return domain.ProfileIndex{
			Active:   domain.DefaultProfile().ID,
			Profiles: []domain.Profile{domain.DefaultProfile()},
		}, nil
	}
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	if idx.Active == "" {
		idx.Active = domain.DefaultProfile().ID
	}
	if len(idx.Profiles) == 0 {
		idx.Profiles = []domain.Profile{domain.DefaultProfile()}
	}
	return idx, nil
}

// SaveProfiles writes profiles.json.
func (s *Store) SaveProfiles(idx domain.ProfileIndex) error {
	return writeJSON(s.profilesPath(), idx)
}

// UseProfile opens a store rooted at the profile directory.
func (s *Store) UseProfile(id string) (*Store, error) {
	dir, err := s.profileDir(id)
	if err != nil {
		return nil, err
	}
	return New(dir)
}

// AddProfile creates a household and returns the updated index.
func (s *Store) AddProfile(name string) (domain.ProfileIndex, error) {
	idx, err := s.LoadProfiles()
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	base := domain.SlugProfile(name)
	id := base
	for n := 2; ; n++ {
		taken := false
		for _, p := range idx.Profiles {
			if p.ID == id {
				taken = true
				break
			}
		}
		if !taken {
			break
		}
		id = fmt.Sprintf("%s-%d", base, n)
		if len(id) > 32 {
			id = id[:32]
		}
	}
	if _, err := s.UseProfile(id); err != nil {
		return domain.ProfileIndex{}, err
	}
	label := strings.TrimSpace(name)
	if label == "" {
		label = id
	}
	idx.Profiles = append(idx.Profiles, domain.Profile{ID: id, Name: label})
	idx.Active = id
	if err := s.SaveProfiles(idx); err != nil {
		return domain.ProfileIndex{}, err
	}
	return idx, nil
}

// SetActiveProfile switches the household.
func (s *Store) SetActiveProfile(id string) (domain.ProfileIndex, error) {
	if err := domain.ValidateProfileID(id); err != nil {
		return domain.ProfileIndex{}, err
	}
	idx, err := s.LoadProfiles()
	if err != nil {
		return domain.ProfileIndex{}, err
	}
	found := false
	for _, p := range idx.Profiles {
		if p.ID == id {
			found = true
			break
		}
	}
	if !found {
		return domain.ProfileIndex{}, fmt.Errorf("perfil desconocido: %s", id)
	}
	idx.Active = id
	if err := s.SaveProfiles(idx); err != nil {
		return domain.ProfileIndex{}, err
	}
	if _, err := s.UseProfile(id); err != nil {
		return domain.ProfileIndex{}, err
	}
	return idx, nil
}

// LoadBirthdays reads the yearly archive.
func (s *Store) LoadBirthdays() ([]domain.Birthday, error) {
	path := filepath.Join(s.Dir, "birthdays.json")
	var items []domain.Birthday
	err := readJSON(path, &items)
	if os.IsNotExist(err) {
		return []domain.Birthday{}, nil
	}
	return items, err
}

// SaveBirthdays writes birthdays.json.
func (s *Store) SaveBirthdays(items []domain.Birthday) error {
	if items == nil {
		items = []domain.Birthday{}
	}
	return writeJSON(filepath.Join(s.Dir, "birthdays.json"), items)
}

// UpsertBirthdaysFromWeek merges parsed lines into the archive.
func (s *Store) UpsertBirthdaysFromWeek(plan domain.WeekPlan) error {
	items, err := s.LoadBirthdays()
	if err != nil {
		return err
	}
	for _, line := range plan.Birthdays {
		parsed, ok := domain.ParseBirthdayLine(line.Text)
		if !ok {
			continue
		}
		found := false
		for i, existing := range items {
			if strings.EqualFold(existing.Name, parsed.Name) && existing.Month == parsed.Month && existing.Day == parsed.Day {
				found = true
				items[i].Name = parsed.Name
				break
			}
		}
		if !found {
			items = append(items, parsed)
		}
	}
	return s.SaveBirthdays(items)
}

// ApplyBirthdaysToWeek fills empty birthday rows with dates that fall in the week.
func ApplyBirthdaysToWeek(plan domain.WeekPlan, items []domain.Birthday) domain.WeekPlan {
	due := domain.BirthdaysInWeek(plan.WeekID, items)
	if len(due) == 0 {
		return plan
	}
	have := map[string]bool{}
	for _, line := range plan.Birthdays {
		have[strings.ToLower(strings.TrimSpace(line.Text))] = true
	}
	next := append(domain.LineList{}, plan.Birthdays...)
	for _, b := range due {
		text := domain.FormatBirthdayLine(b)
		if have[strings.ToLower(text)] {
			continue
		}
		placed := false
		for i, line := range next {
			if strings.TrimSpace(line.Text) == "" {
				next[i].Text = text
				placed = true
				break
			}
		}
		if !placed {
			next = append(next, domain.NewLine(text))
		}
	}
	plan.Birthdays = next
	return plan
}
