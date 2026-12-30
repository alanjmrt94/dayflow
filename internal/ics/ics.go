package ics

import (
	"bufio"
	"fmt"
	"io"
	"net/http"
	"net/url"
	"strings"
	"time"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

const maxICS = 2 << 20

// Event is a simplified calendar item.
type Event struct {
	UID     string
	Summary string
	Start   time.Time
	AllDay  bool
}

// Parse reads VEVENT summaries and start dates.
func Parse(r io.Reader) ([]Event, error) {
	sc := bufio.NewScanner(io.LimitReader(r, maxICS+1))
	sc.Buffer(make([]byte, 0, 64*1024), maxICS)
	var events []Event
	var cur *Event
	for sc.Scan() {
		line := strings.TrimRight(sc.Text(), "\r")
		switch {
		case line == "BEGIN:VEVENT":
			cur = &Event{}
		case line == "END:VEVENT":
			if cur != nil && cur.Summary != "" && !cur.Start.IsZero() {
				events = append(events, *cur)
			}
			cur = nil
		case cur != nil && strings.HasPrefix(line, "UID"):
			cur.UID = valueOf(line)
		case cur != nil && strings.HasPrefix(line, "SUMMARY"):
			cur.Summary = unescape(valueOf(line))
		case cur != nil && strings.HasPrefix(line, "DTSTART"):
			raw := valueOf(line)
			if t, allDay, ok := parseICSTime(raw); ok {
				cur.Start = t
				cur.AllDay = allDay
			}
		}
	}
	return events, sc.Err()
}

func valueOf(line string) string {
	if i := strings.Index(line, ":"); i >= 0 {
		return line[i+1:]
	}
	return ""
}

func unescape(s string) string {
	s = strings.ReplaceAll(s, `\,`, ",")
	s = strings.ReplaceAll(s, `\;`, ";")
	s = strings.ReplaceAll(s, `\n`, " ")
	return strings.TrimSpace(s)
}

func parseICSTime(raw string) (time.Time, bool, bool) {
	raw = strings.TrimSpace(raw)
	if len(raw) == 8 {
		t, err := time.ParseInLocation("20060102", raw, time.Local)
		return t, true, err == nil
	}
	if strings.HasSuffix(raw, "Z") {
		t, err := time.Parse("20060102T150405Z", raw)
		return t.Local(), false, err == nil
	}
	t, err := time.ParseInLocation("20060102T150405", raw, time.Local)
	return t, false, err == nil
}

// FetchHTTPS downloads an ICS feed. Only https is allowed.
func FetchHTTPS(rawURL string) ([]Event, error) {
	u, err := url.Parse(rawURL)
	if err != nil {
		return nil, err
	}
	if u.Scheme != "https" {
		return nil, fmt.Errorf("el calendario tiene que ser https")
	}
	client := &http.Client{
		Timeout: 20 * time.Second,
		CheckRedirect: func(req *http.Request, via []*http.Request) error {
			if req.URL.Scheme != "https" {
				return fmt.Errorf("redirección no https")
			}
			if len(via) >= 5 {
				return fmt.Errorf("demasiadas redirecciones")
			}
			return nil
		},
	}
	resp, err := client.Get(u.String())
	if err != nil {
		return nil, err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return nil, fmt.Errorf("calendario HTTP %d", resp.StatusCode)
	}
	return Parse(resp.Body)
}

// ApplyWeek writes events that fall in the ISO week onto empty day lines.
func ApplyWeek(plan domain.WeekPlan, events []Event) domain.WeekPlan {
	start, err := domain.ParseWeekIDStart(plan.WeekID)
	if err != nil {
		return plan
	}
	for _, ev := range events {
		day := int(ev.Start.Weekday())
		if day == 0 {
			day = 7
		}
		monday := start
		if ev.Start.Before(monday) || !ev.Start.Before(monday.AddDate(0, 0, 7)) {
			continue
		}
		name := domain.AllDays()[day-1]
		lines := plan.Days[name]
		placed := false
		label := ev.Summary
		if !ev.AllDay {
			label = ev.Start.Format("15:04") + " " + label
		}
		for i, line := range lines {
			if strings.TrimSpace(line.Text) == "" {
				lines[i].Text = label
				placed = true
				break
			}
			if line.Text == label {
				placed = true
				break
			}
		}
		if !placed {
			lines = append(lines, domain.NewLine(label))
		}
		plan.Days[name] = lines
	}
	return plan
}

// ExportWeek writes all-day events from non-empty day lines.
func ExportWeek(plan domain.WeekPlan) (string, error) {
	start, err := domain.ParseWeekIDStart(plan.WeekID)
	if err != nil {
		return "", err
	}
	var b strings.Builder
	b.WriteString("BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//DayFlow//ES\r\n")
	for i, day := range domain.AllDays() {
		date := start.AddDate(0, 0, i)
		for _, line := range plan.Days[day] {
			text := strings.TrimSpace(line.Text)
			if text == "" {
				continue
			}
			uid := line.ID
			if uid == "" {
				uid = domain.NewLineID()
			}
			fmt.Fprintf(&b, "BEGIN:VEVENT\r\nUID:%s@dayflow\r\nDTSTART;VALUE=DATE:%s\r\nSUMMARY:%s\r\nEND:VEVENT\r\n",
				uid, date.Format("20060102"), escape(text))
		}
	}
	b.WriteString("END:VCALENDAR\r\n")
	return b.String(), nil
}

func escape(s string) string {
	s = strings.ReplaceAll(s, `\`, `\\`)
	s = strings.ReplaceAll(s, ",", `\,`)
	s = strings.ReplaceAll(s, ";", `\;`)
	return s
}
