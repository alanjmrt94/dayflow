import type { ChecklistItem } from "../types";

type Props = {
  items: ChecklistItem[];
  onChange: (items: ChecklistItem[]) => void;
};

export function CheckList({ items, onChange }: Props) {
  return (
    <div className="checklist">
      {items.map((item, i) => (
        <label key={i} className="checklist-row">
          <input
            type="checkbox"
            checked={item.checked}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, checked: e.target.checked };
              onChange(next);
            }}
          />
          <input
            className="ruled-input"
            value={item.text}
            onChange={(e) => {
              const next = [...items];
              next[i] = { ...item, text: e.target.value };
              onChange(next);
            }}
            spellCheck={false}
          />
        </label>
      ))}
    </div>
  );
}
