package excel

import (
	"strings"

	"github.com/alanjmrt94/dayflow/internal/domain"
)

type columnKind int

const (
	colUnknown columnKind = iota
	colDay
	colImportant
	colMustDo
	colGoals
	colBirthdays
	colShopping
	colNotes
	colDontForget
)

type columnRef struct {
	kind columnKind
	day  domain.DayName
}

func normalizeHeader(s string) string {
	s = strings.TrimSpace(strings.ToLower(s))
	replacer := strings.NewReplacer(
		"á", "a", "é", "e", "í", "i", "ó", "o", "ú", "u", "ü", "u", "ñ", "n",
		"Á", "a", "É", "e", "Í", "i", "Ó", "o", "Ú", "u", "Ü", "u", "Ñ", "n",
		"_", " ", "-", " ",
	)
	s = replacer.Replace(s)
	s = strings.Map(func(r rune) rune {
		switch r {
		case '!', '?', '.', ',', ':', ';', '"', '\'':
			return -1
		default:
			return r
		}
	}, s)
	return strings.Join(strings.Fields(s), " ")
}

func mapHeader(raw string) columnRef {
	h := normalizeHeader(raw)
	switch h {
	case "lunes":
		return columnRef{kind: colDay, day: domain.DayLunes}
	case "martes":
		return columnRef{kind: colDay, day: domain.DayMartes}
	case "miercoles":
		return columnRef{kind: colDay, day: domain.DayMiercoles}
	case "jueves":
		return columnRef{kind: colDay, day: domain.DayJueves}
	case "viernes":
		return columnRef{kind: colDay, day: domain.DayViernes}
	case "sabado":
		return columnRef{kind: colDay, day: domain.DaySabado}
	case "domingo":
		return columnRef{kind: colDay, day: domain.DayDomingo}
	case "importante", "important":
		return columnRef{kind: colImportant}
	case "mustdo", "must do", "de esta semana", "no pasa":
		return columnRef{kind: colMustDo}
	case "metas", "goals", "meta":
		return columnRef{kind: colGoals}
	case "cumpleanos", "cumple", "birthday", "birthdays":
		return columnRef{kind: colBirthdays}
	case "compras", "debo comprar", "shopping":
		return columnRef{kind: colShopping}
	case "notas", "notes", "nota":
		return columnRef{kind: colNotes}
	case "no olvidar", "dontforget", "dont forget", "no olvides":
		return columnRef{kind: colDontForget}
	default:
		return columnRef{kind: colUnknown}
	}
}
