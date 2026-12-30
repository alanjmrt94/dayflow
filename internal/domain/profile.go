package domain

import (
	"fmt"
	"regexp"
	"strings"
)

var profileIDPattern = regexp.MustCompile(`^[a-z0-9][a-z0-9-]{0,31}$`)

// Profile is a local household board set.
type Profile struct {
	ID   string `json:"id"`
	Name string `json:"name"`
}

// ProfileIndex lists local homes and the active one.
type ProfileIndex struct {
	Active   string    `json:"active"`
	Profiles []Profile `json:"profiles"`
}

// DefaultProfile is the first household after migrating legacy files.
func DefaultProfile() Profile {
	return Profile{ID: "casa", Name: "Casa"}
}

// ValidateProfileID rejects ids that could escape the store.
func ValidateProfileID(id string) error {
	if !profileIDPattern.MatchString(id) {
		return fmt.Errorf("invalid profile id %q", id)
	}
	return nil
}

// SlugProfile turns a display name into a safe id.
func SlugProfile(name string) string {
	s := strings.ToLower(strings.TrimSpace(name))
	repl := strings.NewReplacer(
		"á", "a", "é", "e", "í", "i", "ó", "o", "ú", "u", "ü", "u", "ñ", "n",
		" ", "-", "_", "-",
	)
	s = repl.Replace(s)
	var b strings.Builder
	for _, r := range s {
		if (r >= 'a' && r <= 'z') || (r >= '0' && r <= '9') || r == '-' {
			b.WriteRune(r)
		}
	}
	out := strings.Trim(b.String(), "-")
	if out == "" {
		return "hogar"
	}
	if len(out) > 32 {
		out = out[:32]
	}
	return out
}
