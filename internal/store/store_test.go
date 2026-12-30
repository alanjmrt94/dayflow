package store

import (
	"os"
	"path/filepath"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func TestWeekRoundTrip(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	plan := domain.EmptyWeek("2026-W12", "cats")
	plan.Days[domain.DayLunes][0] = domain.NewLine("Dentista")
	if err := st.SaveWeek(plan); err != nil {
		t.Fatal(err)
	}
	loaded, err := st.LoadWeek("2026-W12", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if loaded.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("unexpected day line: %#v", loaded.Days[domain.DayLunes])
	}
	if loaded.ThemeID != "cats" {
		t.Fatalf("theme: %s", loaded.ThemeID)
	}
	if _, err := st.LoadWeek("2026-W99", "minimal"); err == nil {
		t.Fatal("expected invalid week id to fail")
	}
	_ = filepath.Join(dir, "week-2026-W12.json")
}

func TestRejectsUnsafeIDs(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	unsafe := []string{
		"../etc/passwd",
		"2026-W12/../../tmp/x",
		"2026-W12/../week-2026-W12",
		"..",
		"2026-W1",
	}
	for _, id := range unsafe {
		if _, err := st.LoadWeek(id, "minimal"); err == nil {
			t.Fatalf("LoadWeek(%q) should fail", id)
		}
		if err := st.SaveWeek(domain.WeekPlan{WeekID: id}); err == nil {
			t.Fatalf("SaveWeek(%q) should fail", id)
		}
	}
	unsafeMonth := []string{"../x", "2026-13", "2026-3", "2026-03/../../x"}
	for _, id := range unsafeMonth {
		if _, err := st.LoadMonth(id); err == nil {
			t.Fatalf("LoadMonth(%q) should fail", id)
		}
		if err := st.SaveMonth(domain.MonthPlan{MonthID: id}); err == nil {
			t.Fatalf("SaveMonth(%q) should fail", id)
		}
	}
}

func TestNormalizePadsShortSlices(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	plan := domain.WeekPlan{
		WeekID:  "2026-W01",
		ThemeID: "cats",
		Days: map[domain.DayName]domain.LineList{
			domain.DayLunes: {domain.NewLine("solo")},
		},
		Important: domain.LineList{domain.NewLine("a")},
		Goals:     []domain.ChecklistItem{{Text: "g", Checked: true}},
	}
	if err := st.SaveWeek(plan); err != nil {
		t.Fatal(err)
	}
	loaded, err := st.LoadWeek("2026-W01", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if len(loaded.Days[domain.DayLunes]) != 6 || loaded.Days[domain.DayLunes][0].Text != "solo" {
		t.Fatalf("days: %#v", loaded.Days[domain.DayLunes])
	}
	if loaded.Days[domain.DayLunes][0].ID == "" {
		t.Fatal("expected line id")
	}
	if len(loaded.Important) != 8 || loaded.Important[0].Text != "a" {
		t.Fatalf("important: %#v", loaded.Important)
	}
	if len(loaded.Goals) != 4 || !loaded.Goals[0].Checked {
		t.Fatalf("goals: %#v", loaded.Goals)
	}
	if len(loaded.Days[domain.DayMartes]) != 6 {
		t.Fatalf("missing martes pad")
	}
}

func TestNormalizeKeepsExtraLines(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	extra := make(domain.LineList, 8)
	for i := range extra {
		extra[i] = domain.NewLine("x")
	}
	plan := domain.EmptyWeek("2026-W02", "minimal")
	plan.Days[domain.DayLunes] = extra
	if err := st.SaveWeek(plan); err != nil {
		t.Fatal(err)
	}
	loaded, err := st.LoadWeek("2026-W02", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if len(loaded.Days[domain.DayLunes]) != 8 {
		t.Fatalf("truncated: %#v", loaded.Days[domain.DayLunes])
	}
}

func TestMonthRoundTrip(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	plan := domain.EmptyMonth("2026-03")
	plan.Cells = []domain.MonthCell{
		{Date: "2026-03-16", Lines: domain.LineList{domain.NewLine("Dentista"), domain.NewLine("")}},
	}
	plan.MarginNotes[0] = domain.NewLine("Vacaciones")
	plan.Strokes = []domain.MarkerStroke{
		{ID: "s1", Color: "red", Tool: "marker", Points: []domain.Point{{X: 1, Y: 2}}},
	}
	if err := st.SaveMonth(plan); err != nil {
		t.Fatal(err)
	}
	loaded, err := st.LoadMonth("2026-03")
	if err != nil {
		t.Fatal(err)
	}
	if loaded.MonthID != "2026-03" {
		t.Fatalf("monthId: %s", loaded.MonthID)
	}
	if len(loaded.Cells) != 1 || loaded.Cells[0].Date != "2026-03-16" || loaded.Cells[0].Lines[0].Text != "Dentista" {
		t.Fatalf("cells: %#v", loaded.Cells)
	}
	if loaded.MarginNotes[0].Text != "Vacaciones" {
		t.Fatalf("margin: %#v", loaded.MarginNotes)
	}
	if len(loaded.Strokes) != 1 || loaded.Strokes[0].ID != "s1" {
		t.Fatalf("strokes: %#v", loaded.Strokes)
	}
	empty, err := st.LoadMonth("2099-01")
	if err != nil {
		t.Fatal(err)
	}
	if empty.MonthID != "2099-01" || len(empty.MarginNotes) != 6 {
		t.Fatalf("empty template: %#v", empty)
	}
}

func TestSettingsDefaults(t *testing.T) {
	st, err := New(t.TempDir())
	if err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if s.ThemeID != "minimal" {
		t.Fatalf("theme %s", s.ThemeID)
	}
	s.ThemeID = "dogs"
	s.SoundEnabled = false
	if err := st.SaveSettings(s); err != nil {
		t.Fatal(err)
	}
	again, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if again.ThemeID != "dogs" || again.SoundEnabled {
		t.Fatalf("%+v", again)
	}
}

func TestLoadSettingsMissingAutoCapitalizeDefaultsOn(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"themeId":"cats","soundEnabled":true,"defaultView":"week","markerColor":"red"}`)
	if err := os.WriteFile(filepath.Join(dir, "settings.json"), legacy, 0o644); err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if !s.AutoCapitalize {
		t.Fatal("expected autoCapitalize default ON for legacy settings")
	}
}

func TestLoadSettingsAutoCapitalizeOff(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	raw := []byte(`{"themeId":"cats","soundEnabled":true,"defaultView":"week","markerColor":"red","autoCapitalize":false}`)
	if err := os.WriteFile(filepath.Join(dir, "settings.json"), raw, 0o644); err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if s.AutoCapitalize {
		t.Fatal("expected autoCapitalize false when JSON says so")
	}
}

func TestLoadSettingsMissingGuideSeenDefaultsFalse(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"themeId":"cats","soundEnabled":true,"defaultView":"week","markerColor":"red","autoCapitalize":true}`)
	if err := os.WriteFile(filepath.Join(dir, "settings.json"), legacy, 0o644); err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if s.GuideSeen {
		t.Fatal("expected guideSeen default false for legacy settings")
	}
}

func TestLoadSettingsMissingPaletteDefaults(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"themeId":"cats","soundEnabled":true,"defaultView":"week","markerColor":"red"}`)
	if err := os.WriteFile(filepath.Join(dir, "settings.json"), legacy, 0o644); err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if s.MarkerRedHex != "#c82828" || s.MarkerBlueHex != "#1e5ac8" || s.MarkerGreenHex != "#288c46" {
		t.Fatalf("palette defaults: %+v", s)
	}
}

func TestLegacyWeekStringsLoad(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"weekId":"2026-W12","themeId":"cats","days":{"lunes":["Dentista","","","","",""]},"important":["Pagar luz"],"mustDo":[],"goals":[],"birthdays":[],"shopping":[],"dontForget":[],"notes":[],"strokes":[]}`)
	if err := os.WriteFile(filepath.Join(dir, "week-2026-W12.json"), legacy, 0o644); err != nil {
		t.Fatal(err)
	}
	loaded, err := st.LoadWeek("2026-W12", "minimal")
	if err != nil {
		t.Fatal(err)
	}
	if loaded.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("legacy days: %#v", loaded.Days[domain.DayLunes])
	}
	if loaded.Days[domain.DayLunes][0].ID == "" {
		t.Fatal("legacy lines should get ids")
	}
	if loaded.Important[0].Text != "Pagar luz" {
		t.Fatalf("legacy important: %#v", loaded.Important)
	}
}

func TestWriteJSONModeAndTemp(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	if err := st.SaveWeek(domain.EmptyWeek("2026-W12", "cats")); err != nil {
		t.Fatal(err)
	}
	info, err := os.Stat(filepath.Join(dir, "week-2026-W12.json"))
	if err != nil {
		t.Fatal(err)
	}
	if info.Mode().Perm() != 0o600 {
		t.Fatalf("mode %o", info.Mode().Perm())
	}
	matches, _ := filepath.Glob(filepath.Join(dir, "*.tmp"))
	if len(matches) != 0 {
		t.Fatalf("leftover tmp: %v", matches)
	}
}

func TestDefaultDirHonorsXDG(t *testing.T) {
	t.Setenv("XDG_CONFIG_HOME", "/tmp/xdg-dayflow-test")
	dir, err := DefaultDir()
	if err != nil {
		t.Fatal(err)
	}
	if dir != "/tmp/xdg-dayflow-test/dayflow" {
		t.Fatalf("dir %s", dir)
	}
}

func TestLoadSettingsMissingDrawDefaults(t *testing.T) {
	dir := t.TempDir()
	st, err := New(dir)
	if err != nil {
		t.Fatal(err)
	}
	legacy := []byte(`{"themeId":"cats","soundEnabled":true,"defaultView":"week","markerColor":"red"}`)
	if err := os.WriteFile(filepath.Join(dir, "settings.json"), legacy, 0o644); err != nil {
		t.Fatal(err)
	}
	s, err := st.LoadSettings()
	if err != nil {
		t.Fatal(err)
	}
	if s.DrawTool != domain.ToolMarker || s.DrawMode {
		t.Fatalf("draw defaults: %+v", s)
	}
	if s.GrandmaAlmanac {
		t.Fatalf("grandma easter egg should default off: %+v", s)
	}
	if s.UILanguage != "auto" {
		t.Fatalf("uiLanguage default auto: %+v", s)
	}
}
