import type { DayName, LineItem, WeekPlan } from "./types";
import { DAY_ORDER } from "./types";
import { asChecks, asLines, newLine, newLineId } from "./lineItems";

function normalizeHeader(s: string): string {
  return s
    .trim()
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{M}/gu, "")
    .replace(/[_-]/g, " ")
    .replace(/[!?.,:;"']/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

type Col =
  | { kind: "day"; day: DayName }
  | { kind: "important" | "mustDo" | "goals" | "birthdays" | "shopping" | "notes" | "dontForget" | "unknown" };

function mapHeader(raw: string): Col {
  const h = normalizeHeader(raw);
  if ((DAY_ORDER as string[]).includes(h)) return { kind: "day", day: h as DayName };
  if (h === "importante" || h === "important") return { kind: "important" };
  if (h === "mustdo" || h === "must do" || h === "de esta semana" || h === "no pasa") return { kind: "mustDo" };
  if (h === "metas" || h === "goals" || h === "meta") return { kind: "goals" };
  if (h === "cumpleanos" || h === "cumple" || h === "birthday" || h === "birthdays") return { kind: "birthdays" };
  if (h === "compras" || h === "debo comprar" || h === "shopping") return { kind: "shopping" };
  if (h === "notas" || h === "notes" || h === "nota") return { kind: "notes" };
  if (h === "no olvidar" || h === "dontforget" || h === "dont forget" || h === "no olvides") return { kind: "dontForget" };
  return { kind: "unknown" };
}

function detectComma(text: string): "," | ";" {
  const line = text.split(/\r?\n/, 1)[0] || "";
  const semi = (line.match(/;/g) || []).length;
  const comma = (line.match(/,/g) || []).length;
  return semi > comma ? ";" : ",";
}

function parseCsv(text: string): string[][] {
  const comma = detectComma(text);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
        }
      } else {
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      quoted = true;
      continue;
    }
    if (ch === comma) {
      row.push(cell);
      cell = "";
      continue;
    }
    if (ch === "\n") {
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
      continue;
    }
    if (ch === "\r") continue;
    cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows;
}

/** Importa una planilla CSV de semana; mismo criterio de columnas que el import de escritorio. */
export async function importWeekCsv(file: File, weekId: string, themeId: string): Promise<WeekPlan> {
  if (file.size > 8 << 20) {
    throw new Error("el archivo supera 8 MiB");
  }
  const text = await file.text();
  const rows = parseCsv(text);
  const days = {} as Record<DayName, LineItem[]>;
  for (const d of DAY_ORDER) days[d] = [];
  const plan: WeekPlan = {
    weekId,
    themeId,
    days,
    important: [],
    mustDo: [],
    goals: [],
    birthdays: [],
    shopping: [],
    dontForget: [],
    notes: [],
    strokes: [],
    stickers: [],
  };
  if (!rows.length) {
    return padWeek(plan);
  }
  const cols = rows[0].map(mapHeader);
  for (const row of rows.slice(1)) {
    row.forEach((raw, i) => {
      const val = raw.trim();
      const col = cols[i];
      if (!val || !col || col.kind === "unknown") return;
      if (col.kind === "day") {
        plan.days[col.day].push(newLine(val));
        return;
      }
      if (col.kind === "goals" || col.kind === "shopping" || col.kind === "dontForget") {
        plan[col.kind].push({ id: newLineId(), text: val, checked: false });
        return;
      }
      plan[col.kind].push(newLine(val));
    });
  }
  return padWeek(plan);
}

function padWeek(plan: WeekPlan): WeekPlan {
  for (const d of DAY_ORDER) plan.days[d] = asLines(plan.days[d], 6);
  plan.important = asLines(plan.important, 8);
  plan.mustDo = asLines(plan.mustDo, 4);
  plan.birthdays = asLines(plan.birthdays, 4);
  plan.notes = asLines(plan.notes, 4);
  plan.goals = asChecks(plan.goals, 4);
  plan.shopping = asChecks(plan.shopping, 12);
  plan.dontForget = asChecks(plan.dontForget, 4);
  return plan;
}
