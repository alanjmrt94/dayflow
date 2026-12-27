import { useMemo } from "react";
import type { MonthPlan } from "../types";
import { RuledLines } from "./RuledLines";

type Props = {
  plan: MonthPlan;
  onChange: (plan: MonthPlan) => void;
  autoCapitalize?: boolean;
};

const WEEKDAYS = ["Lun", "Mar", "Mié", "Jue", "Vie", "Sáb", "Dom"];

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
  const name = new Date(y, m - 1, 1).toLocaleDateString("es-AR", { month: "long", year: "numeric" });
  return name.charAt(0).toUpperCase() + name.slice(1);
}

export function MonthAlmanac({ plan, onChange, autoCapitalize = true }: Props) {
  const grid = useMemo(() => buildGrid(plan.monthId), [plan.monthId]);

  const linesFor = (date: string): string[] => {
    const cell = plan.cells.find((c) => c.date === date);
    return cell?.lines?.length ? cell.lines : ["", ""];
  };

  const setLines = (date: string, lines: string[]) => {
    const others = plan.cells.filter((c) => c.date !== date);
    onChange({ ...plan, cells: [...others, { date, lines }] });
  };

  return (
    <div className="almanac">
      <header className="almanac-header">
        <h1 className="almanac-title">{monthTitle(plan.monthId)}</h1>
        <p className="almanac-sub">Almanaque de la heladera · vista mensual</p>
      </header>
      <div className="almanac-body">
        <div className="almanac-grid-wrap">
          <div className="almanac-weekdays">
            {WEEKDAYS.map((d) => (
              <div key={d} className="almanac-wd">
                {d}
              </div>
            ))}
          </div>
          <div className="almanac-grid">
            {grid.map((cell, i) =>
              cell.date ? (
                <div key={cell.date} className="almanac-cell">
                  <span className="almanac-daynum">{cell.dayNum}</span>
                  <RuledLines
                    autoCapitalize={autoCapitalize}
                    values={linesFor(cell.date)}
                    onChange={(lines) => setLines(cell.date!, lines)}
                    className="almanac-lines"
                  />
                </div>
              ) : (
                <div key={`e-${i}`} className="almanac-cell almanac-cell--empty" />
              ),
            )}
          </div>
        </div>
        <aside className="almanac-margin">
          <h3>Notas en el margen</h3>
          <p className="hint">Cosas sueltas: comprar gas, teléfono del plomero…</p>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={plan.marginNotes}
            onChange={(marginNotes) => onChange({ ...plan, marginNotes })}
          />
        </aside>
      </div>
    </div>
  );
}
