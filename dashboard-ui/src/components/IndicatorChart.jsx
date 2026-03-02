import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, Legend, ResponsiveContainer,
} from "recharts";

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e"];

function formatValue(v, unit) {
  if (v === null || v === undefined) return "N/A";
  if (unit === "USD") {
    if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
    if (v >= 1e9)  return `$${(v / 1e9).toFixed(1)}B`;
    if (v >= 1e6)  return `$${(v / 1e6).toFixed(1)}M`;
  }
  if (unit === "persons") {
    if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  }
  return Number(v).toLocaleString(undefined, { maximumFractionDigits: 2 });
}

function pivot(rows) {
  const map = {};
  for (const r of rows) {
    if (!map[r.year]) map[r.year] = { year: r.year };
    map[r.year][r.country_code] = r.value;
  }
  return Object.values(map).sort((a, b) => a.year - b.year);
}

const CustomTooltip = ({ active, payload, label, unit }) => {
  if (!active || !payload?.length) return null;
  return (
    <div style={{
      background: "#1e2236", border: "1px solid #2a2f4a", borderRadius: 10,
      padding: "12px 16px", fontSize: 13, minWidth: 160,
    }}>
      <p style={{ color: "#6b7299", fontWeight: 700, marginBottom: 8 }}>{label}</p>
      {payload.map((p) => (
        <div key={p.dataKey} style={{ display: "flex", justifyContent: "space-between", gap: 20, marginBottom: 4 }}>
          <span style={{ color: p.color, fontWeight: 600 }}>{p.dataKey}</span>
          <span style={{ color: "#e2e8f8" }}>{formatValue(p.value, unit)}</span>
        </div>
      ))}
    </div>
  );
};

const CustomLegend = ({ payload }) => (
  <div style={{ display: "flex", gap: 20, justifyContent: "center", paddingTop: 12 }}>
    {payload.map((p) => (
      <div key={p.value} style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <div style={{ width: 10, height: 10, borderRadius: "50%", background: p.color }} />
        <span style={{ color: "#8892b0", fontSize: 12, fontWeight: 600 }}>{p.value}</span>
      </div>
    ))}
  </div>
);

export default function IndicatorChart({ data, selectedCountries, unit }) {
  if (!data || data.length === 0) {
    return (
      <div style={{ textAlign: "center", padding: "80px 0", color: "#3d4a6e" }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📊</div>
        <p style={{ fontSize: 15 }}>Select countries and an indicator to compare</p>
      </div>
    );
  }

  const chartData = pivot(data);

  return (
    <div style={{ padding: "24px 8px 16px" }}>
      <ResponsiveContainer width="100%" height={380}>
        <AreaChart data={chartData} margin={{ top: 10, right: 24, left: 16, bottom: 0 }}>
          <defs>
            {selectedCountries.map((code, i) => (
              <linearGradient key={code} id={`grad-${code}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor={COLORS[i % COLORS.length]} stopOpacity={0.25} />
                <stop offset="95%" stopColor={COLORS[i % COLORS.length]} stopOpacity={0.02} />
              </linearGradient>
            ))}
          </defs>

          <CartesianGrid strokeDasharray="3 3" stroke="#1e2236" vertical={false} />

          <XAxis
            dataKey="year"
            tick={{ fill: "#6b7299", fontSize: 12 }}
            axisLine={{ stroke: "#2a2f4a" }}
            tickLine={false}
          />
          <YAxis
            tickFormatter={(v) => formatValue(v, unit)}
            tick={{ fill: "#6b7299", fontSize: 11 }}
            axisLine={false}
            tickLine={false}
            width={88}
          />

          <Tooltip content={<CustomTooltip unit={unit} />} />
          <Legend content={<CustomLegend />} />

          {selectedCountries.map((code, i) => (
            <Area
              key={code}
              type="monotone"
              dataKey={code}
              stroke={COLORS[i % COLORS.length]}
              strokeWidth={2.5}
              fill={`url(#grad-${code})`}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 0 }}
              connectNulls
            />
          ))}
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
