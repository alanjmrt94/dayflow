package domain

// MarkerColor is a fibrón palette slot (legacy named ink).
type MarkerColor string

const (
	MarkerRed   MarkerColor = "red"
	MarkerBlue  MarkerColor = "blue"
	MarkerGreen MarkerColor = "green"
	MarkerBlack MarkerColor = "black"
)

const (
	DefaultMarkerRedHex   = "#c82828"
	DefaultMarkerBlueHex  = "#1e5ac8"
	DefaultMarkerGreenHex = "#288c46"
	MarkerBlackHex        = "#1e1e1e"
	PencilInkHex          = "#3d3d3d"
	WhiteboardInkHex      = "#1a1a1a"
)

// Point is a normalized canvas coordinate (0–1 relative to the overlay).
type Point struct {
	X float64 `json:"x"`
	Y float64 `json:"y"`
}

// DrawTool is the ink instrument used for a stroke.
type DrawTool string

const (
	ToolMarker     DrawTool = "marker"
	ToolWhiteboard DrawTool = "whiteboard"
	ToolPencil     DrawTool = "pencil"
	ToolEraser     DrawTool = "eraser"
)

// MarkerStroke simulates a fibrón / marcador / pencil stroke on the board.
// Strength 1–5 thickens ink; 6 adds a slight black tint (fibrón only).
// Inks / Widths / Strengths / Blots are optional and keep older JSON valid.
type MarkerStroke struct {
	ID        string      `json:"id"`
	Color     MarkerColor `json:"color"`
	Ink       string      `json:"ink,omitempty"`
	Points    []Point     `json:"points"`
	Width     float64     `json:"width"`
	Opacity   float64     `json:"opacity"`
	Worn      bool        `json:"worn"`
	Tool      DrawTool    `json:"tool,omitempty"`
	Strength  int         `json:"strength,omitempty"`
	Strengths []int       `json:"strengths,omitempty"`
	Inks      []float64   `json:"inks,omitempty"`
	Widths    []float64   `json:"widths,omitempty"`
	Blots     []Point     `json:"blots,omitempty"`
}

// ChecklistItem is a line with an optional checkbox.
type ChecklistItem struct {
	ID      string `json:"id,omitempty"`
	Text    string `json:"text"`
	Checked bool   `json:"checked"`
}

// DayName is a Spanish weekday key used in week plans.
type DayName string

const (
	DayLunes     DayName = "lunes"
	DayMartes    DayName = "martes"
	DayMiercoles DayName = "miercoles"
	DayJueves    DayName = "jueves"
	DayViernes   DayName = "viernes"
	DaySabado    DayName = "sabado"
	DayDomingo   DayName = "domingo"
)

// AllDays returns weekdays Monday–Sunday in order.
func AllDays() []DayName {
	return []DayName{
		DayLunes, DayMartes, DayMiercoles, DayJueves,
		DayViernes, DaySabado, DayDomingo,
	}
}

// WeekPlan is one weekly fridge board.
// Days / listas de renglón aceptan JSON viejo []string y el nuevo []LineItem.
type WeekPlan struct {
	WeekID     string               `json:"weekId"`
	ThemeID    string               `json:"themeId"`
	Days       map[DayName]LineList `json:"days"`
	Important  LineList             `json:"important"`
	MustDo     LineList             `json:"mustDo"`
	Goals      []ChecklistItem      `json:"goals"`
	Birthdays  LineList             `json:"birthdays"`
	Shopping   []ChecklistItem      `json:"shopping"`
	DontForget []ChecklistItem      `json:"dontForget"`
	Notes      LineList             `json:"notes"`
	Strokes    []MarkerStroke       `json:"strokes"`
	Stickers   []Sticker            `json:"stickers,omitempty"`
}

// Sticker is a local cut-out placed on the board (no cloud).
type Sticker struct {
	ID    string  `json:"id"`
	Src   string  `json:"src"`
	X     float64 `json:"x"`
	Y     float64 `json:"y"`
	Scale float64 `json:"scale,omitempty"`
}

// MonthCell holds notes for a single calendar day.
type MonthCell struct {
	Date  string   `json:"date"` // YYYY-MM-DD
	Lines LineList `json:"lines"`
}

// MonthPlan is the monthly almanac view.
type MonthPlan struct {
	MonthID     string         `json:"monthId"` // YYYY-MM
	Cells       []MonthCell    `json:"cells"`
	MarginNotes LineList       `json:"marginNotes"`
	Strokes     []MarkerStroke `json:"strokes"`
	Stickers    []Sticker      `json:"stickers,omitempty"`
}

// ViewMode is the main UI surface.
type ViewMode string

const (
	ViewWeek  ViewMode = "week"
	ViewMonth ViewMode = "month"
)

// Settings persists user preferences.
type Settings struct {
	ThemeID        string      `json:"themeId"`
	SoundEnabled   bool        `json:"soundEnabled"`
	DefaultView    ViewMode    `json:"defaultView"`
	MarkerColor    MarkerColor `json:"markerColor"`
	MarkerRedHex   string      `json:"markerRedHex,omitempty"`
	MarkerBlueHex  string      `json:"markerBlueHex,omitempty"`
	MarkerGreenHex string      `json:"markerGreenHex,omitempty"`
	AutoCapitalize bool        `json:"autoCapitalize"`
	GuideSeen      bool        `json:"guideSeen"`
	WindowWidth    int         `json:"windowWidth,omitempty"`
	WindowHeight   int         `json:"windowHeight,omitempty"`
	DrawTool       DrawTool    `json:"drawTool,omitempty"`
	DrawMode       bool        `json:"drawMode"`
	GrandmaAlmanac bool        `json:"grandmaAlmanac"`
	UILanguage     string      `json:"uiLanguage,omitempty"`
	FridgeMode     bool        `json:"fridgeMode,omitempty"`
	CalendarICSURL string      `json:"calendarIcsUrl,omitempty"`
	ActiveProfile  string      `json:"activeProfile,omitempty"`
}

// ThemeInfo is catalog metadata exposed to the UI.
type ThemeInfo struct {
	ID          string `json:"id"`
	Name        string `json:"name"`
	Description string `json:"description"`
	Layout      string `json:"layout"` // standard | shopping | botanical | paper
}

// EmptyWeek returns a blank week plan for the given IDs.
func EmptyWeek(weekID, themeID string) WeekPlan {
	days := make(map[DayName]LineList, 7)
	for _, d := range AllDays() {
		days[d] = EmptyLines(6)
	}
	return WeekPlan{
		WeekID:     weekID,
		ThemeID:    themeID,
		Days:       days,
		Important:  EmptyLines(8),
		MustDo:     EmptyLines(4),
		Goals:      emptyChecks(4),
		Birthdays:  EmptyLines(4),
		Shopping:   emptyChecks(12),
		DontForget: emptyChecks(4),
		Notes:      EmptyLines(4),
		Strokes:    []MarkerStroke{},
		Stickers:   []Sticker{},
	}
}

func emptyChecks(n int) []ChecklistItem {
	out := make([]ChecklistItem, n)
	for i := range out {
		out[i] = ChecklistItem{ID: NewLineID()}
	}
	return out
}

// EmptyMonth returns a blank month plan.
func EmptyMonth(monthID string) MonthPlan {
	return MonthPlan{
		MonthID:     monthID,
		Cells:       []MonthCell{},
		MarginNotes: EmptyLines(6),
		Strokes:     []MarkerStroke{},
		Stickers:    []Sticker{},
	}
}

// DefaultSettings returns factory defaults.
func DefaultSettings() Settings {
	return Settings{
		ThemeID:        "minimal",
		SoundEnabled:   true,
		DefaultView:    ViewWeek,
		MarkerColor:    MarkerRed,
		MarkerRedHex:   DefaultMarkerRedHex,
		MarkerBlueHex:  DefaultMarkerBlueHex,
		MarkerGreenHex: DefaultMarkerGreenHex,
		AutoCapitalize: true,
		WindowWidth:    1180,
		WindowHeight:   780,
		DrawTool:       ToolMarker,
		DrawMode:       false,
		GrandmaAlmanac: false,
		UILanguage:     "auto",
	}
}
