import { memo, useRef, type ChangeEvent, type KeyboardEvent } from "react";
import { t, tf } from "../i18n";
import type { ChecklistItem } from "../types";
import { applyAutoCap, focusRuledInput, splitToFit } from "../ruledEdit";

type Props = {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
  autoCapitalize?: boolean;
  /** Si false, Enter en el último ítem no agrega fila (columnas fijas de compras). */
  allowGrow?: boolean;
};

function emptyItem(): ChecklistItem {
  return { id: Math.random().toString(16).slice(2, 10), text: "", checked: false };
}

function CheckListInner({
  items,
  onChange,
  autoCapitalize = true,
  allowGrow = true,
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

  const patchText = (index: number, text: string, base = items): ChecklistItem[] => {
    const next = base.map((item, i) => (i === index ? { ...item, text } : item));
    return next;
  };

  const handleChange = (index: number, e: ChangeEvent<HTMLInputElement>) => {
    const input = e.target;
    let text = e.target.value;
    if (autoCapitalize) text = applyAutoCap(text);

    const split = splitToFit(input, text);
    if (!split) {
      onChange(patchText(index, text));
      return;
    }

    let next = patchText(index, autoCapitalize ? applyAutoCap(split.left) : split.left);
    let right = split.right;
    if (autoCapitalize) right = applyAutoCap(right);

    if (index + 1 < next.length) {
      const existing = next[index + 1];
      const merged = existing.text
        ? `${right} ${existing.text}`.replace(/\s+/g, " ").trim()
        : right;
      next = patchText(index + 1, autoCapitalize ? applyAutoCap(merged) : merged, next);
    } else if (allowGrow) {
      next = [...next, { text: right, checked: false }];
    } else {
      onChange(patchText(index, text));
      return;
    }
    onChange(next);
    scheduleFocus(Math.min(index + 1, next.length - 1));
  };

  const handleKeyDown = (index: number, e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      if (index + 1 < items.length) {
        focusRuledInput(rootRef.current, index + 1);
        return;
      }
      if (!allowGrow) return;
      const next = [...items, emptyItem()];
      onChange(next);
      scheduleFocus(next.length - 1);
      return;
    }

    if (e.key === "Tab") {
      const delta = e.shiftKey ? -1 : 1;
      const next = index + delta;
      if (next >= 0 && next < items.length) {
        e.preventDefault();
        focusRuledInput(rootRef.current, next);
      }
      // En el borde, Tab sale de la lista (panel, casillas, otros bloques).
    }
  };

  return (
    <div ref={rootRef} className="checklist">
      {items.map((item, i) => (
        <label key={i} className="checklist-row">
          <input
            type="checkbox"
            checked={item.checked}
            title={item.checked ? "Desmarcar" : "Marcar como hecho"}
            aria-label={item.checked ? "Desmarcar" : "Marcar como hecho"}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, checked: e.target.checked };
              onChange(next);
            }}
          />
          <input
            className="ruled-input"
            value={item.text}
            data-line-index={i}
            onChange={(e) => handleChange(i, e)}
            onKeyDown={(e) => handleKeyDown(i, e)}
            spellCheck={false}
            autoCapitalize={autoCapitalize ? "sentences" : "off"}
            aria-label={tf("itemAria", { n: i + 1 })}
            title={item.text ? undefined : t("writeHintItem")}
          />
        </label>
      ))}
    </div>
  );
}

export const CheckList = memo(CheckListInner, (prev, next) => {
  return (
    prev.items === next.items &&
    prev.onChange === next.onChange &&
    prev.autoCapitalize === next.autoCapitalize &&
    prev.allowGrow === next.allowGrow
  );
});
