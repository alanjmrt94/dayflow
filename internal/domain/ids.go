package domain

import (
	"fmt"
	"time"
)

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
	var year, week int
	_, err := fmt.Sscanf(weekID, "%d-W%d", &year, &week)
	if err != nil {
		return time.Time{}, fmt.Errorf("invalid weekId %q: %w", weekID, err)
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
	t, err := time.ParseInLocation("2006-01", monthID, time.Local)
	if err != nil {
		return "", fmt.Errorf("invalid monthId %q: %w", monthID, err)
	}
	return MonthIDFromTime(t.AddDate(0, delta, 0)), nil
}
