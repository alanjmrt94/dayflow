import { useEffect, useRef, useState } from "react";
import type { ThemeInfo } from "../types";

type Props = {
  themes: ThemeInfo[];
  value: string;
  onChange: (themeId: string) => void;
};

/** Full-row clickable theme menu (avoids tiny native &lt;select&gt; hit target). */
export function ThemePicker({ themes, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = themes.find((t) => t.id === value) || themes[0];

  useEffect(() => {
    if (!open) return;
    const onDoc = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onDoc);
    return () => document.removeEventListener("mousedown", onDoc);
  }, [open]);

  return (
    <div className="theme-picker" ref={rootRef}>
      <button
        type="button"
        className={`theme-picker-btn${open ? " open" : ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        title="Elegir el tema visual de la pizarra"
        onClick={() => setOpen((v) => !v)}
      >
        <span className="theme-picker-name">{current?.name || value}</span>
        <span className="theme-picker-caret" aria-hidden>
          {open ? "▴" : "▾"}
        </span>
      </button>
      {open && (
        <ul className="theme-picker-list" role="listbox">
          {themes.map((t) => (
            <li key={t.id}>
              <button
                type="button"
                role="option"
                aria-selected={t.id === value}
                className={t.id === value ? "selected" : ""}
                title={t.description}
                onClick={() => {
                  onChange(t.id);
                  setOpen(false);
                }}
              >
                {t.name}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
