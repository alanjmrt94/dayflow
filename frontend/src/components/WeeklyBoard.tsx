import { memo, useCallback, useRef } from "react";
import type { DayName, LineItem, ThemeInfo, WeekPlan } from "../types";
import { DAY_ORDER } from "../types";
import { applyTexts, lineTexts, newLine } from "../lineItems";
import { t } from "../i18n";
import { CheckList } from "./CheckList";
import { RuledLines } from "./RuledLines";
import { ThemeDecor, themeCornerArt } from "./ThemeDecor";
import unicornHero from "../assets/themes/unicorn-hero.png";
import unicornRainbow from "../assets/themes/unicorn-rainbow.png";
import botanicalBr from "../assets/themes/botanical-br.png";
import botanicalMid from "../assets/themes/botanical-mid.png";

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

function dayLines(plan: WeekPlan, day: DayName, fallback: number): LineItem[] {
  const lines = plan.days[day];
  if (lines && lines.length > 0) return lines;
  return Array.from({ length: fallback }, () => newLine(""));
}

/** Actualiza un día y, si creció, agrega líneas vacías al resto para igualar. */
function withSyncedDay(plan: WeekPlan, day: DayName, lines: LineItem[]): WeekPlan {
  const prevLen = (plan.days[day] || []).length;
  const days = { ...plan.days, [day]: lines };
  if (lines.length <= prevLen) {
    return { ...plan, days };
  }
  const maxLen = Math.max(...DAY_ORDER.map((d) => (days[d] || []).length), lines.length);
  for (const d of DAY_ORDER) {
    const cur = days[d] || [];
    if (cur.length >= maxLen) continue;
    const next = cur.slice();
    while (next.length < maxLen) next.push(newLine(""));
    days[d] = next;
  }
  return { ...plan, days };
}

type DayColProps = {
  day: DayName;
  values: LineItem[];
  autoCapitalize: boolean;
  fallback: number;
  onDayChange: (day: DayName, lines: LineItem[]) => void;
  onDropLine?: (fromDay: DayName, fromIndex: number, toDay: DayName, toIndex: number) => void;
  variant: "label" | "serif" | "badge";
  colClass?: string;
};

const DayColumn = memo(function DayColumn({
  day,
  values,
  autoCapitalize,
  fallback,
  onDayChange,
  onDropLine,
  variant,
  colClass,
}: DayColProps) {
  const lines = values.length > 0 ? values : Array.from({ length: fallback }, () => newLine(""));
  return (
    <section
      className={colClass || "day-col"}
      onDragOver={(e) => {
        if (onDropLine) e.preventDefault();
      }}
      onDrop={(e) => {
        if (!onDropLine) return;
        e.preventDefault();
        const raw = e.dataTransfer.getData("text/dayflow-line");
        if (!raw) return;
        try {
          const payload = JSON.parse(raw) as { day: DayName; index: number };
          onDropLine(payload.day, payload.index, day, lines.length);
        } catch {
          /* ignore */
        }
      }}
    >
      {variant === "badge" ? (
        <h2 className="day-badge" style={{ background: LLAMA_DAY_COLORS[day] }}>
          {t(`day_${day}`).toUpperCase()}
        </h2>
      ) : (
        <h2 className={variant === "serif" ? "day-label day-label--serif" : "day-label"}>
          {t(`day_${day}`).toUpperCase()}
        </h2>
      )}
      <RuledLines
        dayKey={day}
        autoCapitalize={autoCapitalize}
        values={lineTexts(lines)}
        lineIds={lines.map((line) => line.id)}
        onChange={(v) => onDayChange(day, applyTexts(lines, v))}
        onDropAt={(fromDay, fromIndex, toIndex) => onDropLine?.(fromDay, fromIndex, day, toIndex)}
      />
    </section>
  );
}, (prev, next) =>
  prev.day === next.day &&
  prev.values === next.values &&
  prev.autoCapitalize === next.autoCapitalize &&
  prev.fallback === next.fallback &&
  prev.onDayChange === next.onDayChange &&
  prev.variant === next.variant &&
  prev.colClass === next.colClass &&
  prev.onDropLine === next.onDropLine,
);

export function WeeklyBoard({ plan, theme, onChange, autoCapitalize = true }: Props) {
  const layout = theme.layout || "standard";
  const planRef = useRef(plan);
  planRef.current = plan;
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const setDay = useCallback((day: DayName, lines: LineItem[]) => {
    onChangeRef.current(withSyncedDay(planRef.current, day, lines));
  }, []);

  const dropLine = useCallback((fromDay: DayName, fromIndex: number, toDay: DayName, toIndex: number) => {
    const plan = planRef.current;
    if (fromDay === toDay && fromIndex === toIndex) return;
    const from = [...(plan.days[fromDay] || [])];
    if (fromIndex < 0 || fromIndex >= from.length) return;
    const [moved] = from.splice(fromIndex, 1);
    if (!moved || !moved.text) {
      // Igual se mueve un renglón vacío: deja el hueco.
    }
    if (fromDay === toDay) {
      const dest = from;
      const idx = Math.max(0, Math.min(toIndex > fromIndex ? toIndex - 1 : toIndex, dest.length));
      dest.splice(idx, 0, moved);
      onChangeRef.current({ ...plan, days: { ...plan.days, [fromDay]: dest } });
      return;
    }
    const to = [...(plan.days[toDay] || [])];
    const idx = Math.max(0, Math.min(toIndex, to.length));
    to.splice(idx, 0, moved);
    from.push(newLine(""));
    onChangeRef.current({ ...plan, days: { ...plan.days, [fromDay]: from, [toDay]: to } });
  }, []);

  const setImportant = useCallback((important: string[]) => {
    onChangeRef.current({ ...planRef.current, important: applyTexts(planRef.current.important, important) });
  }, []);
  const setMustDo = useCallback((mustDo: string[]) => {
    onChangeRef.current({ ...planRef.current, mustDo: applyTexts(planRef.current.mustDo, mustDo) });
  }, []);
  const setBirthdays = useCallback((birthdays: string[]) => {
    onChangeRef.current({ ...planRef.current, birthdays: applyTexts(planRef.current.birthdays, birthdays) });
  }, []);
  const setNotes = useCallback((notes: string[]) => {
    onChangeRef.current({ ...planRef.current, notes: applyTexts(planRef.current.notes, notes) });
  }, []);
  const setGoals = useCallback((goals: WeekPlan["goals"]) => {
    onChangeRef.current({ ...planRef.current, goals });
  }, []);
  const setDontForget = useCallback((dontForget: WeekPlan["dontForget"]) => {
    onChangeRef.current({ ...planRef.current, dontForget });
  }, []);
  const setShoppingCol = useCallback((col: number, chunk: WeekPlan["shopping"]) => {
    const shopping = [...planRef.current.shopping];
    for (let i = 0; i < 4; i++) {
      shopping[col * 4 + i] = chunk[i] || { text: "", checked: false };
    }
    onChangeRef.current({ ...planRef.current, shopping });
  }, []);

  if (layout === "botanical") {
    return (
      <div className={`board board--botanical theme-${theme.id}`}>
        <header className="board-header board-header--botanical">
          <ThemeDecor themeId={theme.id} />
          <h1 className="board-title board-title--left">{t("boardTitle")}</h1>
        </header>
        <div className="botanical-grid">
          <div className="botanical-weekdays">
            {DAY_ORDER.slice(0, 5).map((day) => (
              <DayColumn
                key={day}
                day={day}
                values={dayLines(plan, day, 4)}
                autoCapitalize={autoCapitalize}
                fallback={4}
                onDayChange={setDay}
                onDropLine={dropLine}
                variant="serif"
              />
            ))}
          </div>
          <div className="botanical-weekend">
            {DAY_ORDER.slice(5).map((day) => (
              <DayColumn
                key={day}
                day={day}
                values={dayLines(plan, day, 4)}
                autoCapitalize={autoCapitalize}
                fallback={4}
                onDayChange={setDay}
                onDropLine={dropLine}
                variant="serif"
                colClass="day-col day-col--weekend"
              />
            ))}
          </div>
        </div>
        <div className="botanical-bottom">
          <section>
            <h3 className="script-label">{t("dontForget")}</h3>
            <CheckList
              autoCapitalize={autoCapitalize}
              items={plan.dontForget}
              onChange={setDontForget}
            />
          </section>
          <section>
            <h3 className="script-label">{t("notes")}</h3>
            <RuledLines autoCapitalize={autoCapitalize} values={lineTexts(plan.notes)} onChange={setNotes} />
          </section>
        </div>
        <img className="leaf leaf-br" src={botanicalBr} alt="" />
        <img className="leaf leaf-mid" src={botanicalMid} alt="" />
      </div>
    );
  }

  if (layout === "shopping") {
    return (
      <div className={`board board--shopping theme-${theme.id}`}>
        <ThemeDecor themeId={theme.id} />
        <div className="week-grid week-grid--llama">
          {DAY_ORDER.map((day) => (
            <DayColumn
              key={day}
              day={day}
              values={dayLines(plan, day, 5)}
              autoCapitalize={autoCapitalize}
              fallback={5}
              onDayChange={setDay}
              onDropLine={dropLine}
              variant="badge"
            />
          ))}
        </div>
        <section className="shopping-block">
          <h3 className="block-banner block-banner--green">{t("shoppingBanner")}</h3>
          <div className="shopping-cols">
            {[0, 1, 2].map((col) => (
              <CheckList
                key={col}
                autoCapitalize={autoCapitalize}
                allowGrow={false}
                items={plan.shopping.slice(col * 4, col * 4 + 4)}
                onChange={(chunk) => setShoppingCol(col, chunk)}
              />
            ))}
          </div>
        </section>
      </div>
    );
  }

  const cornerArt = themeCornerArt(theme.id);

  return (
    <div className={`board board--standard theme-${theme.id}`}>
      <header
        className={`board-header${theme.id === "cacti" ? " board-header--band" : ""}${
          theme.id === "dogs2" ? " board-header--dogs2" : ""
        }${theme.id === "unicorn" ? " board-header--unicorn" : ""}`}
      >
        {theme.id === "dogs2" ? (
          <>
            <h1 className="board-title board-title--left">{t("weekPlans")}</h1>
            <ThemeDecor themeId={theme.id} />
          </>
        ) : theme.id === "unicorn" ? (
          <>
            <img className="decor-unicorn-rainbow" src={unicornRainbow} alt="" />
            <h1 className="board-title">{t("weekPlans")}</h1>
            <img className="decor-unicorn-hero" src={unicornHero} alt="" />
          </>
        ) : (
          <>
            <ThemeDecor themeId={theme.id} />
            <h1 className="board-title">{t("weekPlans")}</h1>
          </>
        )}
      </header>

      <div className="board-main">
        <div className="week-grid">
          {DAY_ORDER.map((day) => (
            <DayColumn
              key={day}
              day={day}
              values={dayLines(plan, day, 6)}
              autoCapitalize={autoCapitalize}
              fallback={6}
              onDayChange={setDay}
              onDropLine={dropLine}
              variant="label"
            />
          ))}
        </div>
        <aside className="important-col">
          <div className="sticky-label">{t("importantBanner")}</div>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={lineTexts(plan.important)}
            onChange={setImportant}
          />
          {cornerArt && <img className="theme-corner-art" src={cornerArt} alt="" />}
        </aside>
      </div>

      <div className="board-bottom">
        <section className="bottom-block">
          <div className="sticky-label sticky-label--sm">{t("mustDoBanner")}</div>
          <RuledLines autoCapitalize={autoCapitalize} values={lineTexts(plan.mustDo)} onChange={setMustDo} />
        </section>
        <section className="bottom-block">
          <div className="block-banner">{t("goalsBanner")}</div>
          <CheckList autoCapitalize={autoCapitalize} items={plan.goals} onChange={setGoals} />
        </section>
        <section className="bottom-block">
          <div className="sticky-label sticky-label--sm">{t("birthdaysBanner")}</div>
          <RuledLines
            autoCapitalize={autoCapitalize}
            values={lineTexts(plan.birthdays)}
            onChange={setBirthdays}
          />
        </section>
      </div>

      {(theme.id === "cats" || theme.id === "cats2") && <div className="footer-bar footer-bar--dashed" />}
      {(theme.id === "dogs" || theme.id === "dogs2") && <div className="footer-bar footer-bar--blue" />}
      {theme.id === "cacti" && <div className="footer-bar" />}
    </div>
  );
}
