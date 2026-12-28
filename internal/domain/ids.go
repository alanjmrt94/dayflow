package domain

import (
	"fmt"
	"regexp"
	"time"
)

var (
	weekIDPattern  = regexp.MustCompile(`^\d{4}-W\d{2}$`)
	monthIDPattern = regexp.MustCompile(`^\d{4}-(0[1-9]|1[0-2])$`)
)

// ValidateWeekID rejects IDs that are not a real ISO week (YYYY-Www).
func ValidateWeekID(weekID string) error {
	if !weekIDPattern.MatchString(weekID) {
		return fmt.Errorf("invalid weekId %q", weekID)
	}
	start, err := ParseWeekIDStart(weekID)
	if err != nil {
		return err
	}
	if WeekIDFromTime(start) != weekID {
		return fmt.Errorf("invalid weekId %q", weekID)
	}
	return nil
}

// ValidateMonthID rejects IDs that are not YYYY-MM.
func ValidateMonthID(monthID string) error {
	if !monthIDPattern.MatchString(monthID) {
		return fmt.Errorf("invalid monthId %q", monthID)
	}
	return nil
}

// WeekIDFromTime returns an ISO-like week id: YYYY-Www (Monday-based).
func WeekIDFromTime(t time.Time) string {
	year, week := t.ISOWeek()
	return fmt.Sprintf("%d-W%02d", year, week)
}

// MonthIDFromTime returns YYYY-MM.
func MonthIDFromTime(t time.Time) string {
	return t.Format("2006-01")
}

// ParseWeekIDStart returns the Monday of the given week id.
func ParseWeekIDStart(weekID string) (time.Time, error) {
	if !weekIDPattern.MatchString(weekID) {
		return time.Time{}, fmt.Errorf("invalid weekId %q", weekID)
	}
	var year, week int
	_, err := fmt.Sscanf(weekID, "%d-W%d", &year, &week)
	if err != nil {
		return time.Time{}, fmt.Errorf("invalid weekId %q: %w", weekID, err)
	}
	if week < 1 || week > 53 {
		return time.Time{}, fmt.Errorf("invalid weekId %q", weekID)
	}
	// ISO week: find Monday of week 1, then add weeks.
	jan4 := time.Date(year, time.January, 4, 0, 0, 0, 0, time.Local)
	// Weekday: Monday=1 in ISO; Go Sunday=0.
	wd := int(jan4.Weekday())
	if wd == 0 {
		wd = 7
	}
	mondayWeek1 := jan4.AddDate(0, 0, -(wd - 1))
	return mondayWeek1.AddDate(0, 0, (week-1)*7), nil
}

// ShiftWeekID returns weekID shifted by delta weeks (−1 / +1).
func ShiftWeekID(weekID string, delta int) (string, error) {
	start, err := ParseWeekIDStart(weekID)
	if err != nil {
		return "", err
	}
	return WeekIDFromTime(start.AddDate(0, 0, delta*7)), nil
}

// ShiftMonthID returns monthID shifted by delta months.
func ShiftMonthID(monthID string, delta int) (string, error) {
	if err := ValidateMonthID(monthID); err != nil {
		return "", err
	}
	t, err := time.ParseInLocation("2006-01", monthID, time.Local)
	if err != nil {
		return "", fmt.Errorf("invalid monthId %q: %w", monthID, err)
	}
	return MonthIDFromTime(t.AddDate(0, delta, 0)), nil
}
