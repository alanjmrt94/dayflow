import { memo, useRef, type KeyboardEvent, type ChangeEvent } from "react";
import type { DayName } from "../types";
import { DAY_LABELS, DAY_ORDER } from "../types";
import { applyAutoCap, focusRuledInput, splitToFit } from "../ruledEdit";

type Props = {
  values: string[];
  onChange: (values: string[]) => void;
  className?: string;
  autoCapitalize?: boolean;
  /** Columna de día: Tab cicla al primer renglón del día siguiente. */
  dayKey?: DayName;
};

function focusDayFirst(day: DayName) {
  const el = document.querySelector<HTMLInputElement>(
    `input.ruled-input[data-day-key="${day}"][data-line-index="0"]`,
  );
  el?.focus();
}

function RuledLinesInner({
  values,
  onChange,
  className,
  autoCapitalize = true,
  dayKey,
}: Props) {
  const rootRef = useRef<HTMLDivElement>(null);
  const pendingFocus = useRef<number | null>(null);

  const scheduleFocus = (index: number) => {
    pendingFocus.current = index;
    requestAnimationFrame(() => {
      if (pendingFocus.current == null) return;
      focusRuledInput(rootRef.current, pendingFocus.current);
      pendingFocus.current = null;
    });
  };

  const handleChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    let text = e.target.value;
    if (autoCapitalize) text = applyAutoCap(text);

    let next = [...values];
    next[index] = text;

    const split = splitToFit(input, text);
    if (split) {
      next[index] = autoCapitalize ? applyAutoCap(split.left) : split.left;
      let right = split.right;
      if (autoCapitalize) right = applyAutoCap(right);

      if (index + 1 < next.length) {
        const existing = next[index + 1];
        next[index + 1] = existing ? `${right} ${existing}`.replace(/\s+/g, " ").trim() : right;
        if (autoCapitalize) next[index + 1] = applyAutoCap(next[index + 1]);
      } else {
        next = [...next, right];
      }
      onChange(next);
      scheduleFocus(Math.min(index + 1, next.length - 1));
      return;
    }

    onChange(next);
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (index + 1 < values.length) {
        focusRuledInput(rootRef.current, index + 1);
        return;
      }
      const next = [...values, ""];
      onChange(next);
      scheduleFocus(next.length - 1);
      return;
    }

    if (e.key === "Tab" && dayKey) {
      e.preventDefault();
      const i = DAY_ORDER.indexOf(dayKey);
      if (i < 0) return;
      const delta = e.shiftKey ? -1 : 1;
      const nextDay = DAY_ORDER[(i + delta + DAY_ORDER.length) % DAY_ORDER.length];
      focusDayFirst(nextDay);
    }
  };

  return (
    <div ref={rootRef} className={`ruled-lines ${className || ""}`}>
      {values.map((v, i) => (
        <input
          key={i}
          className="ruled-input"
          value={v}
          data-day-key={dayKey}
          data-line-index={i}
          onChange={(e) => handleChange(i, e)}
          onKeyDown={(e) => handleKeyDown(i, e)}
          spellCheck={false}
          autoCapitalize={autoCapitalize ? "sentences" : "off"}
          aria-label={
            dayKey ? `${DAY_LABELS[dayKey]}, renglón ${i + 1}` : `Renglón ${i + 1}`
          }
          title={
            v
              ? undefined
              : dayKey
                ? "Escribí acá · Enter baja · Tab cambia de día"
                : "Escribí acá · Enter baja de renglón"
          }
        />
      ))}
    </div>
  );
}

export const RuledLines = memo(RuledLinesInner, (prev, next) => {
  return (
    prev.values === next.values &&
    prev.onChange === next.onChange &&
    prev.className === next.className &&
    prev.autoCapitalize === next.autoCapitalize &&
    prev.dayKey === next.dayKey
  );
});
