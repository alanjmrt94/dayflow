import { memo, useRef, type KeyboardEvent, type ChangeEvent } from "react";
import type { DayName } from "../types";
import { DAY_ORDER } from "../types";
import { t } from "../i18n";
import { applyAutoCap, focusRuledInput, splitToFit } from "../ruledEdit";

type Props = {
  values: string[];
  onChange: (values: string[]) => void;
  className?: string;
  autoCapitalize?: boolean;
  /** Columna de día: Tab cicla al primer renglón del día siguiente. */
  dayKey?: DayName;
  /** IDs estables para arrastrar el renglón. */
  lineIds?: string[];
  onDropAt?: (fromDay: DayName, fromIndex: number, toIndex: number) => void;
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
  lineIds,
  onDropAt,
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
        <div
          key={lineIds?.[i] || i}
          className="ruled-row"
          onDragOver={(e) => {
            if (onDropAt) e.preventDefault();
          }}
          onDrop={(e) => {
            if (!onDropAt) return;
            e.preventDefault();
            e.stopPropagation();
            const raw = e.dataTransfer.getData("text/dayflow-line");
            if (!raw) return;
            try {
              const payload = JSON.parse(raw) as { day: DayName; index: number };
              onDropAt(payload.day, payload.index, i);
            } catch {
              /* ignore */
            }
          }}
        >
          {dayKey && onDropAt ? (
            <button
              type="button"
              className="ruled-grip"
              draggable
              tabIndex={-1}
              aria-label={t("dragLine")}
              title={t("dragLine")}
              onDragStart={(e) => {
                e.dataTransfer.setData("text/dayflow-line", JSON.stringify({ day: dayKey, index: i }));
                e.dataTransfer.effectAllowed = "move";
              }}
            />
          ) : null}
          <input
            className="ruled-input"
            value={v}
            data-day-key={dayKey}
            data-line-index={i}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            spellCheck={false}
            autoCapitalize={autoCapitalize ? "sentences" : "off"}
            aria-label={
              dayKey ? `${t(`day_${dayKey}`)}, ${t("lineAria")} ${i + 1}` : `${t("lineAria")} ${i + 1}`
            }
            title={
              v
                ? undefined
                : dayKey
                  ? t("writeHintDay")
                  : t("writeHint")
            }
          />
        </div>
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
    prev.dayKey === next.dayKey &&
    prev.lineIds === next.lineIds &&
    prev.onDropAt === next.onDropAt
  );
});
