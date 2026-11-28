type Props = {
  values: string[];
  onChange: (values: string[]) => void;
  className?: string;
};

export function RuledLines({ values, onChange, className }: Props) {
  return (
    <div className={`ruled-lines ${className || ""}`}>
      {values.map((v, i) => (
        <input
          key={i}
          className="ruled-input"
          value={v}
          onChange={(e) => {
            const next = [...values];
            next[i] = e.target.value;
            onChange(next);
          }}
          spellCheck={false}
        />
      ))}
    </div>
  );
}
