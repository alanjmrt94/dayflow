package domain

import (
	"encoding/json"
	"testing"
)

func TestLineListUnmarshalLegacyStrings(t *testing.T) {
	var lines LineList
	if err := json.Unmarshal([]byte(`["Dentista",""]`), &lines); err != nil {
		t.Fatal(err)
	}
	if len(lines) != 2 || lines[0].Text != "Dentista" || lines[0].ID == "" {
		t.Fatalf("%#v", lines)
	}
}

func TestLineListUnmarshalObjects(t *testing.T) {
	var lines LineList
	if err := json.Unmarshal([]byte(`[{"id":"abc","text":"Yoga"}]`), &lines); err != nil {
		t.Fatal(err)
	}
	if len(lines) != 1 || lines[0].ID != "abc" || lines[0].Text != "Yoga" {
		t.Fatalf("%#v", lines)
	}
}
