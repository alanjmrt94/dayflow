import type { WeekPlan } from "./types";
import { DAY_ORDER } from "./types";
import { lineTexts } from "./lineItems";

function csvCell(value: string): string {
  if (/[",\n;]/.test(value)) return `"${value.replace(/"/g, '""')}"`;
  return value;
}

/** Exporta la semana a CSV con las mismas columnas que el import. */
export function weekToCsv(plan: WeekPlan): string {
  const cols = [
    lineTexts(plan.days.lunes),
    lineTexts(plan.days.martes),
    lineTexts(plan.days.miercoles),
    lineTexts(plan.days.jueves),
    lineTexts(plan.days.viernes),
    lineTexts(plan.days.sabado),
    lineTexts(plan.days.domingo),
    lineTexts(plan.important),
    lineTexts(plan.mustDo),
    plan.goals.map((g) => g.text),
    lineTexts(plan.birthdays),
    plan.shopping.map((g) => g.text),
    lineTexts(plan.notes),
    plan.dontForget.map((g) => g.text),
  ];
  const headers = [
    ...DAY_ORDER,
    "importante",
    "de esta semana",
    "metas",
    "cumpleaños",
    "compras",
    "notas",
    "no olvidar",
  ];
  const max = Math.max(1, ...cols.map((c) => c.length));
  const rows = [headers.map(csvCell).join(",")];
  for (let i = 0; i < max; i++) {
    const row = cols.map((c) => c[i] || "");
    if (row.every((v) => !v.trim())) continue;
    rows.push(row.map(csvCell).join(","));
  }
  return rows.join("\n") + "\n";
}
