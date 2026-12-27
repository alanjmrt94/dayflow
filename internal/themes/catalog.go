package themes

import "github.com/alanjmrt94/dayflow/internal/domain"

// Catalog returns all built-in fridge board themes.
func Catalog() []domain.ThemeInfo {
	return []domain.ThemeInfo{
		{
			ID:          "cats",
			Name:        "Gatos",
			Description: "Etiquetas amarillas, pie rojo y gatitos doodle.",
			Layout:      "standard",
		},
		{
			ID:          "cats2",
			Name:        "Gatos 2",
			Description: "Gatitos de la pizarra de referencia, ovillo y gato grande.",
			Layout:      "standard",
		},
		{
			ID:          "cacti",
			Name:        "Cactus",
			Description: "Banda rosa con suculentas y frasco decorativo.",
			Layout:      "standard",
		},
		{
			ID:          "llamas",
			Name:        "Llamas",
			Description: "Días de colores y lista DEBO COMPRAR!",
			Layout:      "shopping",
		},
		{
			ID:          "dogs",
			Name:        "Pichichos",
			Description: "Perritos pastel y burbuja HOLA PICHICHOS.",
			Layout:      "standard",
		},
		{
			ID:          "dogs2",
			Name:        "Pichichos 2",
			Description: "Perritos de la pizarra de referencia y burbuja HOLA PICHICHOS.",
			Layout:      "standard",
		},
		{
			ID:          "botanical",
			Name:        "Botánico",
			Description: "Lun–Vie + fin de semana apilado, hojas tropicales.",
			Layout:      "botanical",
		},
		{
			ID:          "minimal",
			Name:        "Minimal pasteles",
			Description: "Rosa y teal limpios, sin mascotas pesadas.",
			Layout:      "standard",
		},
		{
			ID:          "unicorn",
			Name:        "Unicornio",
			Description: "Arcoíris, unicornio y pasteles.",
			Layout:      "standard",
		},
		{
			ID:          "gopher",
			Name:        "Golang",
			Description: "Nueve gophers recortados y acentos Go (#00ADD8 / #CE3262).",
			Layout:      "standard",
		},
		{
			ID:          "grandma",
			Name:        "El almanaque de la abuela",
			Description: "Almanaque de papel. No se escribe: la abuela usa lápiz.",
			Layout:      "paper",
		},
	}
}

// Valid reports whether themeID exists in the catalog.
func Valid(themeID string) bool {
	for _, t := range Catalog() {
		if t.ID == themeID {
			return true
		}
	}
	return false
}

// LayoutOf returns the layout key for a theme, or "standard".
func LayoutOf(themeID string) string {
	for _, t := range Catalog() {
		if t.ID == themeID {
			return t.Layout
		}
	}
	return "standard"
}
