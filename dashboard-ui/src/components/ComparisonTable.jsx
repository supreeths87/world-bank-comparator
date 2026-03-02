const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e"];

export default function ComparisonTable({ data, countries }) {
  if (!data || data.length === 0) return null;

  const yearMap = {};
  for (const r of data) {
    if (!yearMap[r.year]) yearMap[r.year] = {};
    yearMap[r.year][r.country_code] = r.value;
  }

  const years = Object.keys(yearMap).sort((a, b) => b - a);
  const countryNames = {};
  for (const r of data) countryNames[r.country_code] = r.country_name;

  function fmt(v) {
    if (v === null || v === undefined) return "—";
    return Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 });
  }

  // Find max value per country for bar scaling
  const maxByCountry = {};
  for (const code of countries) {
    maxByCountry[code] = Math.max(...years.map(y => yearMap[y]?.[code] ?? 0));
  }

  return (
    <div style={s.wrapper}>
      <table style={s.table}>
        <thead>
          <tr>
            <th style={s.thYear}>Year</th>
            {countries.map((code, i) => (
              <th key={code} style={{ ...s.th, borderBottomColor: COLORS[i] }}>
                <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                  <span style={{ width: 8, height: 8, borderRadius: "50%", background: COLORS[i], flexShrink: 0, display: "inline-block" }} />
                  {countryNames[code] ?? code}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {years.map((year, yi) => (
            <tr key={year} style={{ background: yi % 2 === 0 ? "transparent" : "#1a1d2a" }}>
              <td style={s.tdYear}>{year}</td>
              {countries.map((code, i) => {
                const val = yearMap[year]?.[code];
                const pct = val != null && maxByCountry[code] > 0
                  ? (val / maxByCountry[code]) * 100
                  : 0;
                return (
                  <td key={code} style={s.td}>
                    <div style={s.cellInner}>
                      <span style={s.cellValue}>{fmt(val)}</span>
                      {pct > 0 && (
                        <div style={s.barBg}>
                          <div style={{ ...s.barFill, width: `${pct}%`, background: COLORS[i] + "60" }} />
                        </div>
                      )}
                    </div>
                  </td>
                );
              })}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

const s = {
  wrapper: { overflowX: "auto", padding: "0 0 8px" },
  table: {
    width: "100%", borderCollapse: "collapse", fontSize: 13,
  },
  thYear: {
    padding: "14px 20px", textAlign: "left", color: "#6b7299",
    fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: ".08em",
    borderBottom: "2px solid #2a2f4a", width: 80,
  },
  th: {
    padding: "14px 20px", textAlign: "left", color: "#e2e8f8",
    fontSize: 12, fontWeight: 700,
    borderBottom: "2px solid",
  },
  tdYear: {
    padding: "10px 20px", color: "#4a5180", fontWeight: 700,
    fontSize: 13, borderRight: "1px solid #1e2236",
  },
  td: { padding: "8px 20px" },
  cellInner: { display: "flex", flexDirection: "column", gap: 3 },
  cellValue: { color: "#e2e8f8", fontWeight: 500 },
  barBg:   { height: 3, background: "#1e2236", borderRadius: 2, overflow: "hidden" },
  barFill: { height: "100%", borderRadius: 2, transition: "width .3s" },
};
