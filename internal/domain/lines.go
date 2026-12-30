package domain

import (
	"bytes"
	"crypto/rand"
	"encoding/hex"
	"encoding/json"
	"fmt"
)

// LineItem is one ruled row with a stable id (drag, undo, history).
type LineItem struct {
	ID   string `json:"id"`
	Text string `json:"text"`
}

// LineList is a week/month row list. JSON accepts legacy []string.
type LineList []LineItem

// NewLineID returns a short random id.
func NewLineID() string {
	var b [8]byte
	if _, err := rand.Read(b[:]); err != nil {
		return fmt.Sprintf("l%x", b)
	}
	return hex.EncodeToString(b[:])
}

// NewLine builds a line with a fresh id.
func NewLine(text string) LineItem {
	return LineItem{ID: NewLineID(), Text: text}
}

// EmptyLines returns n blank rows with ids.
func EmptyLines(n int) LineList {
	out := make(LineList, n)
	for i := range out {
		out[i] = NewLine("")
	}
	return out
}

// Texts returns the visible strings (import/export).
func (l LineList) Texts() []string {
	out := make([]string, len(l))
	for i, item := range l {
		out[i] = item.Text
	}
	return out
}

// LinesFromTexts wraps strings as items, keeping ids when the previous list aligns.
func LinesFromTexts(prev LineList, texts []string) LineList {
	out := make(LineList, len(texts))
	for i, text := range texts {
		id := ""
		if i < len(prev) {
			id = prev[i].ID
		}
		if id == "" {
			id = NewLineID()
		}
		out[i] = LineItem{ID: id, Text: text}
	}
	return out
}

// UnmarshalJSON accepts []string (legacy) or []LineItem.
func (l *LineList) UnmarshalJSON(data []byte) error {
	data = bytes.TrimSpace(data)
	if len(data) == 0 || bytes.Equal(data, []byte("null")) {
		*l = nil
		return nil
	}
	var raw []json.RawMessage
	if err := json.Unmarshal(data, &raw); err != nil {
		return err
	}
	out := make(LineList, 0, len(raw))
	for _, item := range raw {
		item = bytes.TrimSpace(item)
		if len(item) == 0 || bytes.Equal(item, []byte("null")) {
			out = append(out, NewLine(""))
			continue
		}
		if item[0] == '"' {
			var text string
			if err := json.Unmarshal(item, &text); err != nil {
				return err
			}
			out = append(out, NewLine(text))
			continue
		}
		var line LineItem
		if err := json.Unmarshal(item, &line); err != nil {
			return err
		}
		if line.ID == "" {
			line.ID = NewLineID()
		}
		out = append(out, line)
	}
	*l = out
	return nil
}

// PadLines ensures at least n entries without truncating extras.
func PadLines(in LineList, n int) LineList {
	if len(in) >= n {
		out := make(LineList, len(in))
		copy(out, in)
		for i := range out {
			if out[i].ID == "" {
				out[i].ID = NewLineID()
			}
		}
		return out
	}
	out := make(LineList, n)
	copy(out, in)
	for i := range out {
		if out[i].ID == "" {
			out[i].ID = NewLineID()
		}
	}
	return out
}
