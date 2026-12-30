package domain

import (
	"regexp"
	"strconv"
	"strings"
	"time"
)

// Birthday is a yearly recurring date stored outside a single week.
type Birthday struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Month       int    `json:"month"`
	Day         int    `json:"day"`
	CheckedYear int    `json:"checkedYear,omitempty"`
}

var birthdayDate = regexp.MustCompile(`(?i)(\d{1,2})[/-](\d{1,2})(?:[/-](\d{2,4}))?`)

// ParseBirthdayLine reads "Ana 12/03" or "12-03 Juan".
func ParseBirthdayLine(text string) (Birthday, bool) {
	text = strings.TrimSpace(text)
	if text == "" {
		return Birthday{}, false
	}
	m := birthdayDate.FindStringSubmatch(text)
	if m == nil {
		return Birthday{}, false
	}
	day, _ := strconv.Atoi(m[1])
	month, _ := strconv.Atoi(m[2])
	if month < 1 || month > 12 || day < 1 || day > 31 {
		return Birthday{}, false
	}
	name := strings.TrimSpace(birthdayDate.ReplaceAllString(text, ""))
	name = strings.Trim(name, " -–,")
	if name == "" {
		name = text
	}
	return Birthday{ID: NewLineID(), Name: name, Month: month, Day: day}, true
}

// FormatBirthdayLine is the board text for a recurring birthday.
func FormatBirthdayLine(b Birthday) string {
	return strings.TrimSpace(b.Name) + " " + pad2(b.Day) + "/" + pad2(b.Month)
}

func pad2(n int) string {
	if n < 10 {
		return "0" + strconv.Itoa(n)
	}
	return strconv.Itoa(n)
}

// DateInYear returns the birthday date in year, or Feb 28 if needed.
func (b Birthday) DateInYear(year int) time.Time {
	day := b.Day
	if b.Month == 2 && day == 29 && !isLeap(year) {
		day = 28
	}
	return time.Date(year, time.Month(b.Month), day, 0, 0, 0, 0, time.Local)
}

func isLeap(year int) bool {
	return year%4 == 0 && (year%100 != 0 || year%400 == 0)
}

// BirthdaysInWeek returns archive entries that fall in the ISO week.
func BirthdaysInWeek(weekID string, items []Birthday) []Birthday {
	start, err := ParseWeekIDStart(weekID)
	if err != nil {
		return nil
	}
	end := start.AddDate(0, 0, 7)
	var out []Birthday
	for _, b := range items {
		for _, year := range []int{start.Year(), end.Year()} {
			d := b.DateInYear(year)
			if !d.Before(start) && d.Before(end) {
				out = append(out, b)
				break
			}
		}
	}
	return out
}
