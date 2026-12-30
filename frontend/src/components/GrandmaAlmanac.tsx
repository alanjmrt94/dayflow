import { useEffect, useMemo, useState } from "react";
import {
  grandmaAlmanacPeriod,
  holidayNote,
  MONTH_NAMES,
  moonKind,
  moonPhase,
  WEEKDAY_NAMES,
} from "../grandmaAlmanac";
import { t } from "../i18n";

type Props = {
  onWriteAttempt: () => void;
};

type Cell = {
  day: number | null;
  sunday: boolean;
  note: string | null;
};

function buildCells(year: number, month: number): Cell[] {
  const first = new Date(year, month, 1);
  const startPad = first.getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const cells: Cell[] = [];
  for (let i = 0; i < startPad; i++) {
    cells.push({ day: null, sunday: i === 0, note: null });
  }
  const foldLastSunday = daysInMonth === 31 && new Date(year, month, 24).getDay() === new Date(year, month, 31).getDay();
  for (let day = 1; day <= daysInMonth; day++) {
    if (foldLastSunday && day === 31) continue;
    const weekday = new Date(year, month, day).getDay();
    cells.push({
      day,
      sunday: weekday === 0,
      note: holidayNote(year, month, day),
    });
  }
  while (cells.length % 7 !== 0) {
    cells.push({ day: null, sunday: false, note: null });
  }
  return cells;
}

function moonMarks(year: number, month: number): { day: number; kind: ReturnType<typeof moonKind> }[] {
  const daysInMonth = new Date(year, month + 1, 0).getDate();
  const marks: { day: number; kind: ReturnType<typeof moonKind> }[] = [];
  let prev = moonKind(moonPhase(new Date(year, month, 1)));
  for (let day = 1; day <= daysInMonth; day++) {
    const kind = moonKind(moonPhase(new Date(year, month, day, 12)));
    if (kind !== prev && (kind === "new" || kind === "full" || kind === "waxing" || kind === "waning")) {
      if (kind === "new" || kind === "full" || ((kind === "waxing" || kind === "waning") && marks.length < 4)) {
        marks.push({ day, kind });
      }
    }
    prev = kind;
  }
  return marks.slice(0, 4);
}

function MoonIcon({ kind }: { kind: ReturnType<typeof moonKind> }) {
  if (kind === "new") {
    return <span className="grandma-moon grandma-moon--new" aria-hidden />;
  }
  if (kind === "full") {
    return <span className="grandma-moon grandma-moon--full" aria-hidden />;
  }
  if (kind === "waxing") {
    return <span className="grandma-moon grandma-moon--waxing" aria-hidden />;
  }
  return <span className="grandma-moon grandma-moon--waning" aria-hidden />;
}

export function GrandmaAlmanac({ onWriteAttempt }: Props) {
  const [period, setPeriod] = useState(() => grandmaAlmanacPeriod());
  const cells = useMemo(() => buildCells(period.year, period.month), [period]);
  const moons = useMemo(() => moonMarks(period.year, period.month), [period]);
  const firstNote = holidayNote(period.year, period.month, 1);

  useEffect(() => {
    const refresh = () => {
      const next = grandmaAlmanacPeriod();
      setPeriod((prev) => (prev.year === next.year && prev.month === next.month ? prev : next));
    };
    const id = window.setInterval(refresh, 60_000);
    const onVisible = () => {
      if (document.visibilityState === "visible") refresh();
    };
    window.addEventListener("focus", refresh);
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      window.clearInterval(id);
      window.removeEventListener("focus", refresh);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, []);

  return (
    <div
      className="grandma-stage"
      onPointerDown={(e) => {
        e.preventDefault();
        onWriteAttempt();
      }}
    >
      <article className="grandma-sheet" aria-label={t("grandmaSheet")}>
        <header className="grandma-head">
          <h1>{MONTH_NAMES[period.month]}</h1>
          <strong>{period.year}</strong>
        </header>
        <div className="grandma-weekdays">
          {WEEKDAY_NAMES.map((name) => (
            <span key={name}>{name}</span>
          ))}
        </div>
        {firstNote && (
          <p className="grandma-holiday">
            <span>1</span> {firstNote}
          </p>
        )}
        <div className="grandma-moons">
          {moons.map((mark) => (
            <span key={`${mark.kind}-${mark.day}`} className="grandma-moon-item">
              <MoonIcon kind={mark.kind} />
              {mark.day}
            </span>
          ))}
        </div>
        <div className="grandma-grid">
          {cells.map((cell, i) => (
            <div
              key={i}
              className={`grandma-cell${cell.sunday ? " grandma-cell--sunday" : ""}${
                cell.day == null ? " grandma-cell--empty" : ""
              }`}
            >
              {cell.day != null && (
                <span className="grandma-day">
                  {cell.day === 24 &&
                  new Date(period.year, period.month + 1, 0).getDate() === 31 &&
                  new Date(period.year, period.month, 24).getDay() ===
                    new Date(period.year, period.month, 31).getDay() ? (
                    <>
                      24/<small>31</small>
                    </>
                  ) : (
                    cell.day
                  )}
                </span>
              )}
            </div>
          ))}
        </div>
        <footer className="grandma-foot">Milenium · Cal12</footer>
      </article>
    </div>
  );
}
