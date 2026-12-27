import type { DayName, ThemeInfo, WeekPlan } from "../types";
import { DAY_LABELS, DAY_ORDER } from "../types";
import { CheckList } from "./CheckList";
import { RuledLines } from "./RuledLines";
import { ThemeDecor } from "./ThemeDecor";

type Props = {
  plan: WeekPlan;
  theme: ThemeInfo;
  onChange: (plan: WeekPlan) => void;
  autoCapitalize?: boolean;
};

const LLAMA_DAY_COLORS: Record<string, string> = {
  lunes: "#7bc45a",
  martes: "#e89a4a",
  miercoles: "#6aa8b8",
  jueves: "#e8a84a",
  viernes: "#e878a0",
  sabado: "#5ab8d0",
  domingo: "#7bc45a",
};

function dayLines(plan: WeekPlan, day: DayName, fallback: number): string[] {
  const lines = plan.days[day];
  if (lines && lines.length > 0) return lines;
  return Array(fallback).fill("");
}

/** Actualiza un día y, si creció, agrega líneas vacías al resto para igualar. */
function withSyncedDay(plan: WeekPlan, day: DayName, lines: string[]): WeekPlan {
  const days = { ...plan.days, [day]: lines };
  const maxLen = Math.max(...DAY_ORDER.map((d) => (days[d] || []).length), lines.length);
  for (const d of DAY_ORDER) {
    const cur = [...(days[d] || [])];
    while (cur.length < maxLen) cur.push("");
    days[d] = cur;
  }
  return { ...plan, days };
}

export function WeeklyBoard({ plan, theme, onChange, autoCapitalize = true }: Props) {
  const layout = theme.layout || "standard";

  const setDay = (day: DayName, lines: string[]) => {
    onChange(withSyncedDay(plan, day, lines));
  };

  if (layout === "botanical") {
    return (
      <div className={`board board--botanical theme-${theme.id}`}>
        <header className="board-header board-header--botanical">
          <ThemeDecor themeId={theme.id} />
          <h1 className="board-title board-title--left">Planner Semanal</h1>
        </header>
        <div className="botanical-grid">
          <div className="botanical-weekdays">
            {DAY_ORDER.slice(0, 5).map((day) => (
              <section key={day} className="day-col">
                <h2 className="day-label day-label--serif">{DAY_LABELS[day]}</h2>
                <RuledLines
                  dayKey={day}
                  autoCapitalize={autoCapitalize}
                  values={dayLines(plan, day, 4)}
                  onChange={(v) => setDay(day, v)}
                />
              </section>
            ))}
          </div>
          <div className="botanical-weekend">
            {DAY_ORDER.slice(5).map((day) => (
              <section key={day} className="day-col day-col--weekend">
                <h2 className="day-label day-label--serif">{DAY_LABELS[day]}</h2>
                <RuledLines
                  dayKey={day}
                  autoCapitalize={autoCapitalize}
                  values={dayLines(plan, day, 4)}
                  onChange={(v) => setDay(day, v)}
                />
              </section>
            ))}
          </div>
        </div>
        <div className="botanical-bottom">
          <section>
            <h3 className="script-label">No te olvides:</h3>
            <CheckList
              autoCapitalize={autoCapitalize}
              items={plan.dontForget}
              onChange={(dontForget) => onChange({ ...plan, dontForget })}
            />
          </section>
          <section>
            <h3 className="script-label">Notas:</h3>
            <RuledLines
              autoCapitalize={autoCapitalize}
              values={plan.notes}
              onChange={(notes) => onChange({ ...plan, notes })}
            />
          </section>
        </div>
        <svg className="leaf leaf-br" viewBox="0 0 100 80" aria-hidden>
          <path d="M90 70 C60 40 40 20 10 10 C40 30 70 50 90 70Z" fill="#3d6b4f" opacity="0.8" />
        </svg>
      </div>
    );
  }

  if (layout === "shopping") {
    return (
      <div className={`board board--shopping theme-${theme.id}`}>
        <ThemeDecor themeId={theme.id} />
        <div className="week-grid week-grid--llama">
          {DAY_ORDER.map((day) => (
            <section key={day} className="day-col">
              <h2 className="day-badge" style={{ background: LLAMA_DAY_COLORS[day] }}>
                {DAY_LABELS[day]}
              </h2>
              <RuledLines
                dayKey={day}
                autoCapitalize={autoCapitalize}
                values={dayLines(plan, day, 5)}
                onChange={(v) => setDay(day, v)}
              />
            </section>
          ))}
        </div>
        <section className="shopping-block">
          <h3 className="block-banner block-banner--green">DEBO COMPRAR!</h3>
          <div className="shopping-cols">
            {[0, 1, 2].map((col) => (
              <CheckList
                key={col}
                autoCapitalize={autoCapitalize}
                allowGrow={false}
                items={plan.shopping.slice(col * 4, col * 4 + 4)}
                onChange={(chunk) => {
                  const shopping = [...plan.shopping];
                  for (let i = 0; i < 4; i++) {
                    shopping[col * 4 + i] = chunk[i] || { text: "", checked: false };
                  }
                  onChange({ ...plan, shopping });
                }}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className={`board board--standard theme-${theme.id}`}>
      <header className={`board-header${theme.id === "cacti" ? " board-header--band" : ""}`}>
        <ThemeDecor themeId={theme.id} />
        <h1 className="board-title">Mis planes para esta semana</h1>
      </header>

      <div className="board-main">
        <div className="week-grid">
          {DAY_ORDER.map((day) => (
            <section key={day} className="day-col">
              <h2 className="day-label">{DAY_LABELS[day]}</h2>
              <RuledLines
                dayKey={day}
                autoCapitalize={autoCapitalize}
                values={dayLines(plan, day, 6)}
                onChange={(v) => setDay(day, v)}
              />
            </section>
          ))}
        </div>
        <aside className="important-col">
          <div className="sticky-label">IMPORTANTE</div>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={plan.important}
            onChange={(important) => onChange({ ...plan, important })}
          />
        </aside>
      </div>

      <div className="board-bottom">
        <section className="bottom-block">
          <div className="sticky-label sticky-label--sm">DE ESTA SEMANA NO PASA!!!</div>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={plan.mustDo}
            onChange={(mustDo) => onChange({ ...plan, mustDo })}
          />
        </section>
        <section className="bottom-block">
          <div className="block-banner">METAS SEMANALES</div>
          <CheckList
            autoCapitalize={autoCapitalize}
            items={plan.goals}
            onChange={(goals) => onChange({ ...plan, goals })}
          />
        </section>
        <section className="bottom-block">
          <div className="sticky-label sticky-label--sm">CUMPLEAÑOS!!!</div>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={plan.birthdays}
            onChange={(birthdays) => onChange({ ...plan, birthdays })}
          />
        </section>
      </div>

      {theme.id === "cats" && <div className="footer-bar footer-bar--dashed" />}
      {theme.id === "dogs" && <div className="footer-bar footer-bar--blue" />}
    </div>
  );
}
