// Package excel loads weekly fridge plans from CSV or XLSX spreadsheets.
//
// Entrypoint:
//
//	func ImportWeek(path string, weekID, themeID string) (domain.WeekPlan, error)
//
// Expected column headers (Spanish, flexible aliases — accents optional):
// lunes…domingo, importante, mustDo / "de esta semana" / "no pasa",
// metas / goals, cumpleanos / cumpleaños, compras / "debo comprar",
// notas / notes, "no olvidar" / dontForget.
//
// Only fills domain.WeekPlan fields — no parallel schema.
package excel
