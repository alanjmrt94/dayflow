import type { DayName, MonthPlan, ThemeInfo, WeekPlan } from "../types";
import { DAY_ORDER } from "../types";
import { applyTexts, lineTexts, newLine } from "../lineItems";
import { t } from "../i18n";
import { CheckList } from "./CheckList";
import { RuledLines } from "./RuledLines";

export type MobileWeekSection =
  | "important"
  | "mustDo"
  | "goals"
  | "birthdays"
  | "shopping"
  | "notes"
  | "dontForget";

export const MOBILE_SECTIONS: { id: MobileWeekSection; labelKey: string }[] = [
  { id: "important", labelKey: "important" },
  { id: "mustDo", labelKey: "mustDo" },
  { id: "goals", labelKey: "goals" },
  { id: "birthdays", labelKey: "birthdays" },
  { id: "shopping", labelKey: "shopping" },
  { id: "notes", labelKey: "notesShort" },
  { id: "dontForget", labelKey: "dontForgetShort" },
];

function sectionLabel(id: MobileWeekSection): string {
  const item = MOBILE_SECTIONS.find((s) => s.id === id);
  return item ? t(item.labelKey) : id;
}

type WeekProps = {
  plan: WeekPlan;
  theme: ThemeInfo;
  autoCapitalize: boolean;
  day: DayName;
  section: MobileWeekSection;
  pane: "day" | "section";
  onDay: (day: DayName) => void;
  onSection: (section: MobileWeekSection) => void;
  onPane: (pane: "day" | "section") => void;
  onChange: (plan: WeekPlan) => void;
};

function dayLines(plan: WeekPlan, day: DayName) {
  const lines = plan.days[day];
  if (lines && lines.length > 0) return lines;
  return Array.from({ length: 6 }, () => newLine(""));
}

export function MobileWeekBoard({
  plan,
  theme,
  autoCapitalize,
  day,
  section,
  pane,
  onDay,
  onSection,
  onPane,
  onChange,
}: WeekProps) {
  const setDayLines = (lines: string[]) => {
    onChange({ ...plan, days: { ...plan.days, [day]: applyTexts(dayLines(plan, day), lines) } });
  };

  return (
    <div className={`board board--mobile theme-${theme.id}`}>
      <header className="mobile-board-head">
        <h1>{pane === "day" ? t(`day_${day}`) : sectionLabel(section)}</h1>
        <p>{plan.weekId}</p>
      </header>

      <div className="mobile-pane-row" role="tablist" aria-label={t("viewDaySection")}>
        <button
          type="button"
          role="tab"
          className={pane === "day" ? "mobile-chip active" : "mobile-chip"}
          aria-selected={pane === "day"}
          onClick={() => onPane("day")}
        >
          {t("day")}
        </button>
        <button
          type="button"
          role="tab"
          className={pane === "section" ? "mobile-chip active" : "mobile-chip"}
          aria-selected={pane === "section"}
          onClick={() => onPane("section")}
        >
          {t("section")}
        </button>
      </div>

      {pane === "day" ? (
        <>
          <div className="mobile-chip-row" role="tablist" aria-label={t("weekDays")}>
            {DAY_ORDER.map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                className={d === day ? "mobile-chip active" : "mobile-chip"}
                aria-selected={d === day}
                onClick={() => onDay(d)}
              >
                {t(`day_${d}`).slice(0, 3)}
              </button>
            ))}
          </div>
          <RuledLines
            dayKey={day}
            autoCapitalize={autoCapitalize}
            values={lineTexts(dayLines(plan, day))}
            onChange={setDayLines}
          />
        </>
      ) : (
        <>
          <div className="mobile-chip-row" role="tablist" aria-label={t("section")}>
            {MOBILE_SECTIONS.map((s) => (
              <button
                key={s.id}
                type="button"
                role="tab"
                className={s.id === section ? "mobile-chip active" : "mobile-chip"}
                aria-selected={s.id === section}
                onClick={() => onSection(s.id)}
              >
                {t(s.labelKey)}
              </button>
            ))}
          </div>
          {section === "important" && (
            <RuledLines
              autoCapitalize={autoCapitalize}
              values={lineTexts(plan.important)}
              onChange={(important) => onChange({ ...plan, important: applyTexts(plan.important, important) })}
            />
          )}
          {section === "mustDo" && (
            <RuledLines
              autoCapitalize={autoCapitalize}
              values={lineTexts(plan.mustDo)}
              onChange={(mustDo) => onChange({ ...plan, mustDo: applyTexts(plan.mustDo, mustDo) })}
            />
          )}
          {section === "goals" && (
            <CheckList
              autoCapitalize={autoCapitalize}
              items={plan.goals}
              onChange={(goals) => onChange({ ...plan, goals })}
            />
          )}
          {section === "birthdays" && (
            <RuledLines
              autoCapitalize={autoCapitalize}
              values={lineTexts(plan.birthdays)}
              onChange={(birthdays) => onChange({ ...plan, birthdays: applyTexts(plan.birthdays, birthdays) })}
            />
          )}
          {section === "shopping" && (
            <CheckList
              autoCapitalize={autoCapitalize}
              allowGrow={false}
              items={plan.shopping}
              onChange={(shopping) => onChange({ ...plan, shopping })}
            />
          )}
          {section === "notes" && (
            <RuledLines
              autoCapitalize={autoCapitalize}
              values={lineTexts(plan.notes)}
              onChange={(notes) => onChange({ ...plan, notes: applyTexts(plan.notes, notes) })}
            />
          )}
          {section === "dontForget" && (
            <CheckList
              autoCapitalize={autoCapitalize}
              items={plan.dontForget}
              onChange={(dontForget) => onChange({ ...plan, dontForget })}
            />
          )}
        </>
      )}
    </div>
  );
}

type MonthProps = {
  plan: MonthPlan;
  autoCapitalize: boolean;
  date: string;
  pane: "day" | "section";
  onDate: (date: string) => void;
  onPane: (pane: "day" | "section") => void;
  onChange: (plan: MonthPlan) => void;
};

function daysInMonth(monthId: string): string[] {
  const [y, m] = monthId.split("-").map(Number);
  const n = new Date(y, m, 0).getDate();
  return Array.from({ length: n }, (_, i) => `${monthId}-${String(i + 1).padStart(2, "0")}`);
}

export function MobileMonthBoard({ plan, autoCapitalize, date, pane, onDate, onPane, onChange }: MonthProps) {
  const dates = daysInMonth(plan.monthId);
  const cell = plan.cells.find((c) => c.date === date);
  const lines = cell?.lines?.length ? cell.lines : [newLine(""), newLine("")];

  const setLines = (next: string[]) => {
    const others = plan.cells.filter((c) => c.date !== date);
    onChange({ ...plan, cells: [...others, { date, lines: applyTexts(lines, next) }] });
  };

  return (
    <div className="board board--mobile">
      <header className="mobile-board-head">
        <h1>{pane === "day" ? date.slice(8) : t("margin")}</h1>
        <p>{plan.monthId}</p>
      </header>
      <div className="mobile-pane-row" role="tablist" aria-label={t("view")}>
        <button
          type="button"
          role="tab"
          className={pane === "day" ? "mobile-chip active" : "mobile-chip"}
          aria-selected={pane === "day"}
          onClick={() => onPane("day")}
        >
          {t("day")}
        </button>
        <button
          type="button"
          role="tab"
          className={pane === "section" ? "mobile-chip active" : "mobile-chip"}
          aria-selected={pane === "section"}
          onClick={() => onPane("section")}
        >
          {t("margin")}
        </button>
      </div>
      {pane === "day" ? (
        <>
          <div className="mobile-chip-row mobile-chip-row--days" role="tablist" aria-label={t("monthDays")}>
            {dates.map((d) => (
              <button
                key={d}
                type="button"
                role="tab"
                className={d === date ? "mobile-chip active" : "mobile-chip"}
                aria-selected={d === date}
                onClick={() => onDate(d)}
              >
                {Number(d.slice(8))}
              </button>
            ))}
          </div>
          <RuledLines autoCapitalize={autoCapitalize} values={lineTexts(lines)} onChange={setLines} />
        </>
      ) : (
        <RuledLines
          autoCapitalize={autoCapitalize}
          values={lineTexts(plan.marginNotes)}
          onChange={(marginNotes) => onChange({ ...plan, marginNotes: applyTexts(plan.marginNotes, marginNotes) })}
        />
      )}
    </div>
  );
}
