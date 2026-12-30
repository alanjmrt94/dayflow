import { useEffect, useRef, useState } from "react";
import { t } from "../i18n";
import type { ThemeInfo } from "../types";

function themeName(theme: ThemeInfo | undefined, fallback: string): string {
  if (!theme) return fallback;
  const key = `theme_${theme.id}`;
  const label = t(key);
  return label === key ? theme.name : label;
}

function themeDesc(theme: ThemeInfo): string {
  const key = `theme_${theme.id}_desc`;
  const label = t(key);
  return label === key ? theme.description : label;
}

type Props = {
  themes: ThemeInfo[];
  value: string;
  onChange: (themeId: string) => void;
};

/** Full-row clickable theme menu (avoids tiny native &lt;select&gt; hit target). */
export function ThemePicker({ themes, value, onChange }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const current = themes.find((theme) => theme.id === value) || themes[0];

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
        title={t("themePick")}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="theme-picker-name">{themeName(current, value)}</span>
        <span className="theme-picker-caret" aria-hidden>
          {open ? "▴" : "▾"}
        </span>
      </button>
      {open && (
        <ul className="theme-picker-list" role="listbox">
          {themes.map((theme) => (
            <li key={theme.id}>
              <button
                type="button"
                role="option"
                aria-selected={theme.id === value}
                className={theme.id === value ? "selected" : ""}
                title={themeDesc(theme)}
                onClick={() => {
                  onChange(theme.id);
                  setOpen(false);
                }}
              >
                {themeName(theme, theme.name)}
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
