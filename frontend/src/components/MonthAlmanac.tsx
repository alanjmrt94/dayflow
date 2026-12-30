import { memo, useCallback, useMemo, useRef } from "react";
import type { MonthPlan } from "../types";
import { currentLang, t } from "../i18n";
import { RuledLines } from "./RuledLines";

type Props = {
  plan: MonthPlan;
  onChange: (plan: MonthPlan) => void;
  autoCapitalize?: boolean;
};

const WEEKDAYS = ["weekdayMon", "weekdayTue", "weekdayWed", "weekdayThu", "weekdayFri", "weekdaySat", "weekdaySun"] as const;
const EMPTY_LINES = ["", ""];

function buildGrid(monthId: string): { date: string | null; dayNum: number | null }[] {
  const [y, m] = monthId.split("-").map(Number);
  const first = new Date(y, m - 1, 1);
  // Monday-first index
  let startPad = first.getDay() - 1;
  if (startPad < 0) startPad = 6;
  const daysInMonth = new Date(y, m, 0).getDate();
  const cells: { date: string | null; dayNum: number | null }[] = [];
  for (let i = 0; i < startPad; i++) {
    cells.push({ date: null, dayNum: null });
  }
  for (let d = 1; d <= daysInMonth; d++) {
    const date = `${monthId}-${String(d).padStart(2, "0")}`;
    cells.push({ date, dayNum: d });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ date: null, dayNum: null });
  }
  return cells;
}

function monthTitle(monthId: string): string {
  const [y, m] = monthId.split("-").map(Number);
  const locale = currentLang() === "es" ? "es-AR" : "en-US";
  const name = new Date(y, m - 1, 1).toLocaleDateString(locale, { month: "long", year: "numeric" });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

const MonthCell = memo(function MonthCell({
  date,
  dayNum,
  lines,
  autoCapitalize,
  onSetLines,
}: {
  date: string;
  dayNum: number | null;
  lines: string[];
  autoCapitalize: boolean;
  onSetLines: (date: string, lines: string[]) => void;
}) {
  return (
    <div className="almanac-cell">
      <span className="almanac-daynum">{dayNum}</span>
      <RuledLines
        autoCapitalize={autoCapitalize}
        values={lines}
        onChange={(next) => onSetLines(date, next)}
        className="almanac-lines"
      />
    </div>
  );
}, (prev, next) =>
  prev.date === next.date &&
  prev.dayNum === next.dayNum &&
  prev.lines === next.lines &&
  prev.autoCapitalize === next.autoCapitalize &&
  prev.onSetLines === next.onSetLines,
);

export function MonthAlmanac({ plan, onChange, autoCapitalize = true }: Props) {
  const grid = useMemo(() => buildGrid(plan.monthId), [plan.monthId]);
  const planRef = useRef(plan);
  planRef.current = plan;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const linesFor = (date: string): string[] => {
    const cell = plan.cells.find((c) => c.date === date);
    return cell?.lines?.length ? cell.lines : EMPTY_LINES;
  };

  const setLines = useCallback((date: string, lines: string[]) => {
    const current = planRef.current;
    const others = current.cells.filter((c) => c.date !== date);
    onChangeRef.current({ ...current, cells: [...others, { date, lines }] });
  }, []);

  const setMarginNotes = useCallback((marginNotes: string[]) => {
    onChangeRef.current({ ...planRef.current, marginNotes });
  }, []);

  return (
    <div className="almanac">
      <header className="almanac-header">
        <h1 className="almanac-title">{monthTitle(plan.monthId)}</h1>
        <p className="almanac-sub">{t("almanacSub")}</p>
      </header>
      <div className="almanac-body">
        <div className="almanac-grid-wrap">
          <div className="almanac-weekdays">
            {WEEKDAYS.map((d) => (
              <div key={d} className="almanac-wd">
                {t(d)}
              </div>
            ))}
          </div>
          <div className="almanac-grid">
            {grid.map((cell, i) =>
              cell.date ? (
                <MonthCell
                  key={cell.date}
                  date={cell.date}
                  dayNum={cell.dayNum}
                  lines={linesFor(cell.date)}
                  autoCapitalize={autoCapitalize}
                  onSetLines={setLines}
                />
              ) : (
                <div key={`e-${i}`} className="almanac-cell almanac-cell--empty" />
              ),
            )}
          </div>
        </div>
        <aside className="almanac-margin">
          <h3>{t("marginNotes")}</h3>
          <p className="hint">{t("marginHint")}</p>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={plan.marginNotes}
            onChange={setMarginNotes}
          />
        </aside>
      </div>
    </div>
  );
}
