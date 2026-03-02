const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e"];

export default function CountrySelector({ countries, selected, onChange }) {
  function toggle(code) {
    if (selected.includes(code)) {
      onChange(selected.filter(c => c !== code));
    } else if (selected.length < 4) {
      onChange([...selected, code]);
    }
  }

  return (
    <div style={s.wrapper}>
      <div style={s.chips}>
        {selected.map((code, i) => {
          const country = countries.find(c => c.country_code === code);
          return (
            <span key={code}
              style={{ ...s.chip, background: COLORS[i] + "26", borderColor: COLORS[i] + "66", color: COLORS[i] }}
              onClick={() => toggle(code)} title="Click to remove">
              <span style={{ ...s.chipDot, background: COLORS[i] }} />
              {country?.country_name ?? code}
              <span style={s.chipX}>×</span>
            </span>
          );
        })}
        {selected.length === 0 && <span style={s.placeholder}>No countries selected</span>}
      </div>

      <select style={s.select} value="" onChange={e => e.target.value && toggle(e.target.value)}>
        <option value="">+ Add country…</option>
        {countries
          .filter(c => !selected.includes(c.country_code))
          .map(c => (
            <option key={c.country_code} value={c.country_code}>
              {c.country_name} ({c.country_code})
            </option>
          ))}
      </select>
    </div>
  );
}

const s = {
  wrapper:     { display: "flex", flexDirection: "column", gap: 8 },
  chips:       { display: "flex", gap: 6, flexWrap: "wrap", minHeight: 30, alignItems: "center" },
  placeholder: { fontSize: 12, color: "#3d4266", fontStyle: "italic" },
  chip: {
    display: "inline-flex", alignItems: "center", gap: 6,
    padding: "4px 10px 4px 8px", borderRadius: 20, border: "1px solid",
    fontSize: 12, fontWeight: 600, cursor: "pointer", userSelect: "none",
    transition: "opacity .15s",
  },
  chipDot: { width: 6, height: 6, borderRadius: "50%", flexShrink: 0 },
  chipX:   { marginLeft: 2, opacity: 0.6, fontSize: 14, lineHeight: 1 },
  select: {
    padding: "9px 12px", borderRadius: 8, border: "1px solid #2a2f4a",
    background: "#1e2236", color: "#e2e8f8", fontSize: 13,
    width: "100%", maxWidth: 300, cursor: "pointer", outline: "none",
  },
};
