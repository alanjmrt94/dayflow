package ics

import (
	"strings"
	"testing"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

func TestParseAndApplyWeek(t *testing.T) {
	raw := "BEGIN:VCALENDAR\r\nBEGIN:VEVENT\r\nUID:1\r\nDTSTART;VALUE=DATE:20260316\r\nSUMMARY:Dentista\r\nEND:VEVENT\r\nEND:VCALENDAR\r\n"
	events, err := Parse(strings.NewReader(raw))
	if err != nil {
		t.Fatal(err)
	}
	if len(events) != 1 || events[0].Summary != "Dentista" {
		t.Fatalf("%#v", events)
	}
	plan := domain.EmptyWeek("2026-W12", "minimal")
	plan = ApplyWeek(plan, events)
	if plan.Days[domain.DayLunes][0].Text != "Dentista" {
		t.Fatalf("%#v", plan.Days[domain.DayLunes])
	}
}

func TestFetchRejectsHTTP(t *testing.T) {
	if _, err := FetchHTTPS("http://example.com/cal.ics"); err == nil {
		t.Fatal("expected https only")
	}
}
