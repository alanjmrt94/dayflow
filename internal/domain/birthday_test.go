package domain

import "testing"

func TestParseBirthdayLine(t *testing.T) {
	b, ok := ParseBirthdayLine("Ana 12/03")
	if !ok || b.Name != "Ana" || b.Day != 12 || b.Month != 3 {
		t.Fatalf("%+v %v", b, ok)
	}
}

func TestBirthdaysInWeek(t *testing.T) {
	items := []Birthday{{Name: "Ana", Month: 3, Day: 16}}
	got := BirthdaysInWeek("2026-W12", items)
	if len(got) != 1 {
		t.Fatalf("%#v", got)
	}
	if len(BirthdaysInWeek("2026-W01", items)) != 0 {
		t.Fatal("should be empty")
	}
}
