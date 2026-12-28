package domain

import (
	"testing"
	"time"
)

func TestWeekIDFromTime(t *testing.T) {
	// 2026-03-16 is a Monday in ISO week 12 of 2026.
	d := time.Date(2026, 3, 16, 12, 0, 0, 0, time.UTC)
	got := WeekIDFromTime(d)
	if got != "2026-W12" {
		t.Fatalf("got %s want 2026-W12", got)
	}
}

func TestParseWeekIDStartRoundTrip(t *testing.T) {
	start, err := ParseWeekIDStart("2026-W12")
	if err != nil {
		t.Fatal(err)
	}
	if start.Weekday() != time.Monday {
		t.Fatalf("expected Monday, got %v", start.Weekday())
	}
	if WeekIDFromTime(start) != "2026-W12" {
		t.Fatalf("round-trip failed: %s", WeekIDFromTime(start))
	}
}

func TestMonthIDFromTime(t *testing.T) {
	d := time.Date(2026, 10, 11, 0, 0, 0, 0, time.UTC)
	if got := MonthIDFromTime(d); got != "2026-10" {
		t.Fatalf("got %s", got)
	}
}

func TestShiftWeekID(t *testing.T) {
	got, err := ShiftWeekID("2026-W12", 1)
	if err != nil {
		t.Fatal(err)
	}
	if got != "2026-W13" {
		t.Fatalf("got %s want 2026-W13", got)
	}
	back, err := ShiftWeekID(got, -1)
	if err != nil {
		t.Fatal(err)
	}
	if back != "2026-W12" {
		t.Fatalf("back: %s", back)
	}
	// Year boundary: 2025-W01 ← from late 2024.
	prev, err := ShiftWeekID("2025-W01", -1)
	if err != nil {
		t.Fatal(err)
	}
	if prev != "2024-W52" && prev != "2024-W53" {
		t.Fatalf("year boundary: %s", prev)
	}
	if _, err := ShiftWeekID("bad", 1); err == nil {
		t.Fatal("expected error for invalid weekId")
	}
	if err := ValidateWeekID("2026-W99"); err == nil {
		t.Fatal("expected error for week 99")
	}
	if err := ValidateWeekID("2026-W12/../x"); err == nil {
		t.Fatal("expected error for path-like weekId")
	}
}

func TestShiftMonthID(t *testing.T) {
	got, err := ShiftMonthID("2026-01", -1)
	if err != nil {
		t.Fatal(err)
	}
	if got != "2025-12" {
		t.Fatalf("got %s want 2025-12", got)
	}
	next, err := ShiftMonthID("2026-12", 1)
	if err != nil {
		t.Fatal(err)
	}
	if next != "2027-01" {
		t.Fatalf("got %s want 2027-01", next)
	}
	if _, err := ShiftMonthID("nope", 1); err == nil {
		t.Fatal("expected error for invalid monthId")
	}
}
