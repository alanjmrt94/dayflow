import type { ChecklistItem, DayName, LineItem, MonthPlan, WeekPlan } from "./types";
import { DAY_ORDER } from "./types";

export function newLineId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID().replace(/-/g, "").slice(0, 16);
  }
  return Math.random().toString(16).slice(2, 10) + Date.now().toString(16).slice(-8);
}

export function newLine(text = ""): LineItem {
  return { id: newLineId(), text };
}

export function asLines(value: unknown, min = 0): LineItem[] {
  const src = Array.isArray(value) ? value : [];
  const out: LineItem[] = src.map((item) => {
    if (typeof item === "string") return newLine(item);
    if (item && typeof item === "object") {
      const rec = item as { id?: string; text?: string };
      return { id: rec.id || newLineId(), text: rec.text || "" };
    }
    return newLine("");
  });
  while (out.length < min) out.push(newLine(""));
  return out;
}

export function lineTexts(lines: LineItem[] | undefined): string[] {
  return (lines || []).map((line) => line.text);
}

export function applyTexts(prev: LineItem[] | undefined, texts: string[]): LineItem[] {
  const src = Array.isArray(prev) ? prev : [];
  return texts.map((text, i) => ({
    id: src[i]?.id || newLineId(),
    text,
  }));
}

export function asChecks(value: unknown, min = 0): ChecklistItem[] {
  const src = Array.isArray(value) ? value : [];
  const out: ChecklistItem[] = src.map((item) => {
    if (item && typeof item === "object") {
      const rec = item as ChecklistItem;
      return { id: rec.id || newLineId(), text: rec.text || "", checked: !!rec.checked };
    }
    return { id: newLineId(), text: "", checked: false };
  });
  while (out.length < min) out.push({ id: newLineId(), text: "", checked: false });
  return out;
}

export function emptyWeekLines(weekId: string, themeId: string): WeekPlan {
  const days = {} as Record<DayName, LineItem[]>;
  for (const d of DAY_ORDER) days[d] = asLines([], 6);
  return {
    weekId,
    themeId,
    days,
    important: asLines([], 8),
    mustDo: asLines([], 4),
    goals: asChecks([], 4),
    birthdays: asLines([], 4),
    shopping: asChecks([], 12),
    dontForget: asChecks([], 4),
    notes: asLines([], 4),
    strokes: [],
    stickers: [],
  };
}

export function emptyMonthLines(monthId: string): MonthPlan {
  return { monthId, cells: [], marginNotes: asLines([], 6), strokes: [], stickers: [] };
}

export function normalizeWeekPlan(plan: WeekPlan | null | undefined, weekId: string, themeId: string): WeekPlan {
  const base = emptyWeekLines(weekId, themeId);
  if (!plan || typeof plan !== "object") return base;
  const days = { ...base.days };
  for (const d of DAY_ORDER) {
    days[d] = asLines(plan.days?.[d], 6);
  }
  return {
    weekId: plan.weekId || weekId,
    themeId: plan.themeId || themeId,
    days,
    important: asLines(plan.important, 8),
    mustDo: asLines(plan.mustDo, 4),
    goals: asChecks(plan.goals, 4),
    birthdays: asLines(plan.birthdays, 4),
    shopping: asChecks(plan.shopping, 12),
    dontForget: asChecks(plan.dontForget, 4),
    notes: asLines(plan.notes, 4),
    strokes: Array.isArray(plan.strokes) ? plan.strokes : [],
    stickers: Array.isArray(plan.stickers) ? plan.stickers : [],
  };
}

export function normalizeMonthPlan(plan: MonthPlan | null | undefined, monthId: string): MonthPlan {
  const base = emptyMonthLines(monthId);
  if (!plan || typeof plan !== "object") return base;
  return {
    monthId: plan.monthId || monthId,
    cells: Array.isArray(plan.cells)
      ? plan.cells.map((cell) => ({ date: cell.date, lines: asLines(cell.lines, 0) }))
      : [],
    marginNotes: asLines(plan.marginNotes, 6),
    strokes: Array.isArray(plan.strokes) ? plan.strokes : [],
    stickers: Array.isArray(plan.stickers) ? plan.stickers : [],
  };
}
