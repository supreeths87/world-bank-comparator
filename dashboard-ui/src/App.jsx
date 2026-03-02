import { useEffect, useState, useCallback } from "react";
import CountrySelector from "./components/CountrySelector";
import IndicatorChart  from "./components/IndicatorChart";
import ComparisonTable from "./components/ComparisonTable";
import { getCountries, getIndicators, compareCountries, getLatest } from "./services/api";

const COLORS = ["#6366f1", "#f59e0b", "#10b981", "#f43f5e"];

const INDICATOR_ICONS = {
  "NY.GDP.MKTP.CD":    "💰",
  "SE.ADT.LITR.ZS":   "📚",
  "SP.DYN.LE00.IN":   "❤️",
  "SH.XPD.CHEX.GD.ZS":"🏥",
  "SP.POP.TOTL":      "👥",
  "SI.POV.GINI":      "⚖️",
};

function formatStatValue(v, unit) {
  if (v === null || v === undefined) return "—";
  if (unit === "USD") {
    if (v >= 1e12) return `$${(v / 1e12).toFixed(2)}T`;
    if (v >= 1e9)  return `$${(v / 1e9).toFixed(1)}B`;
    if (v >= 1e6)  return `$${(v / 1e6).toFixed(1)}M`;
  }
  if (unit === "persons") {
    if (v >= 1e9) return `${(v / 1e9).toFixed(2)}B`;
    if (v >= 1e6) return `${(v / 1e6).toFixed(1)}M`;
  }
  return Number(v).toLocaleString(undefined, { maximumFractionDigits: 1 });
}

export default function App() {
  const [countries,   setCountries]   = useState([]);
  const [indicators,  setIndicators]  = useState([]);
  const [selected,    setSelected]    = useState(["USA", "IND", "DEU"]);
  const [indicator,   setIndicator]   = useState("NY.GDP.MKTP.CD");
  const [startYear,   setStartYear]   = useState(2005);
  const [endYear,     setEndYear]     = useState(2022);
  const [chartData,   setChartData]   = useState([]);
  const [latestData,  setLatestData]  = useState([]);
  const [loading,     setLoading]     = useState(false);
  const [error,       setError]       = useState(null);
  const [activeTab,   setActiveTab]   = useState("chart");

  useEffect(() => {
    getCountries().then(setCountries).catch(console.error);
    getIndicators().then(setIndicators).catch(console.error);
  }, []);

  const fetchData = useCallback(async () => {
    if (selected.length === 0 || !indicator) return;
    setLoading(true);
    setError(null);
    try {
      const [chart, latest] = await Promise.all([
        compareCountries({ countries: selected, indicator, startYear, endYear }),
        getLatest({ indicator, countries: selected }),
      ]);
      setChartData(chart);
      setLatestData(latest);
    } catch {
      setError("Failed to fetch data. Is the API server running on :3001?");
    } finally {
      setLoading(false);
    }
  }, [selected, indicator, startYear, endYear]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const currentIndicator = indicators.find(i => i.indicator_code === indicator);
  const icon = INDICATOR_ICONS[indicator] ?? "📊";

  // Build latest value map: country_code → { value, year }
  const latestMap = {};
  for (const r of latestData) latestMap[r.country_code] = r;

  return (
    <div style={s.page}>
      {/* ── Header ── */}
      <header style={s.header}>
        <div style={s.headerInner}>
          <div>
            <div style={s.headerBadge}>WORLD BANK DATA</div>
            <h1 style={s.title}>Country Comparator</h1>
            <p style={s.subtitle}>Compare GDP, literacy, health stats across 217 countries</p>
          </div>
          <div style={s.headerMeta}>
            <div style={s.metaItem}>
              <span style={s.metaNum}>217</span>
              <span style={s.metaLabel}>Countries</span>
            </div>
            <div style={s.metaDivider} />
            <div style={s.metaItem}>
              <span style={s.metaNum}>6</span>
              <span style={s.metaLabel}>Indicators</span>
            </div>
            <div style={s.metaDivider} />
            <div style={s.metaItem}>
              <span style={s.metaNum}>23yr</span>
              <span style={s.metaLabel}>History</span>
            </div>
          </div>
        </div>
      </header>

      <div style={s.body}>
        {/* ── Controls ── */}
        <div style={s.controls}>
          <div style={s.controlGroup}>
            <label style={s.label}>Countries <span style={s.labelHint}>(max 4)</span></label>
            <CountrySelector countries={countries} selected={selected} onChange={setSelected} />
          </div>
          <div style={s.controlGroup}>
            <label style={s.label}>Indicator</label>
            <select style={s.select} value={indicator} onChange={e => setIndicator(e.target.value)}>
              {indicators.map(ind => (
                <option key={ind.indicator_code} value={ind.indicator_code}>
                  {INDICATOR_ICONS[ind.indicator_code] ?? "📊"} {ind.indicator_name}
                </option>
              ))}
            </select>
          </div>
          <div style={s.controlGroup}>
            <label style={s.label}>Year Range</label>
            <div style={{ display:"flex", gap:8, alignItems:"center" }}>
              <input type="number" min="1960" max="2023" value={startYear}
                onChange={e => setStartYear(+e.target.value)} style={s.yearInput} />
              <span style={{ color:"var(--muted)" }}>→</span>
              <input type="number" min="1960" max="2023" value={endYear}
                onChange={e => setEndYear(+e.target.value)} style={s.yearInput} />
            </div>
          </div>
        </div>

        {/* ── Stat Cards ── */}
        {selected.length > 0 && (
          <div style={s.cards}>
            {selected.map((code, i) => {
              const country = countries.find(c => c.country_code === code);
              const stat    = latestMap[code];
              return (
                <div key={code} style={{ ...s.card, borderTopColor: COLORS[i] }}>
                  <div style={s.cardTop}>
                    <span style={{ ...s.cardDot, background: COLORS[i] }} />
                    <span style={s.cardCountry}>{country?.country_name ?? code}</span>
                  </div>
                  <div style={s.cardValue}>
                    {stat ? formatStatValue(stat.value, currentIndicator?.unit) : "—"}
                  </div>
                  <div style={s.cardMeta}>
                    {icon} {currentIndicator?.indicator_name ?? indicator}
                    {stat?.year ? <span style={s.cardYear}> · {stat.year}</span> : null}
                  </div>
                  {country?.region && (
                    <div style={s.cardRegion}>{country.region}</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* ── Chart Card ── */}
        <div style={s.chartCard}>
          <div style={s.chartHeader}>
            <div>
              <span style={s.chartIcon}>{icon}</span>
              <span style={s.chartTitle}>{currentIndicator?.indicator_name ?? indicator}</span>
              {currentIndicator?.unit && (
                <span style={s.chartUnit}>{currentIndicator.unit}</span>
              )}
            </div>
            <div style={s.tabs}>
              {["chart","table"].map(tab => (
                <button key={tab} style={{ ...s.tab, ...(activeTab===tab ? s.tabActive : {}) }}
                  onClick={() => setActiveTab(tab)}>
                  {tab === "chart" ? "▲ Chart" : "≡ Table"}
                </button>
              ))}
            </div>
          </div>

          {loading && (
            <div style={s.stateBox}>
              <div style={s.spinner} />
              <p style={s.stateText}>Fetching data…</p>
            </div>
          )}
          {error && <div style={s.errorBox}>{error}</div>}

          {!loading && !error && (
            activeTab === "chart"
              ? <IndicatorChart data={chartData} selectedCountries={selected} unit={currentIndicator?.unit} />
              : <ComparisonTable data={chartData} countries={selected} />
          )}
        </div>
      </div>
    </div>
  );
}

/* ── Styles ── */
const s = {
  page: { minHeight:"100vh", display:"flex", flexDirection:"column" },

  header: {
    background: "linear-gradient(135deg, #1a1040 0%, #151826 50%, #0d1929 100%)",
    borderBottom: "1px solid #2a2f4a",
    padding: "32px 32px 28px",
  },
  headerInner: { maxWidth:1200, margin:"0 auto", display:"flex", justifyContent:"space-between", alignItems:"flex-end", gap:24, flexWrap:"wrap" },
  headerBadge: { display:"inline-block", fontSize:10, fontWeight:700, letterSpacing:".12em", color:"#818cf8", background:"rgba(99,102,241,.15)", border:"1px solid rgba(99,102,241,.3)", borderRadius:4, padding:"3px 8px", marginBottom:10 },
  title:    { fontSize:32, fontWeight:800, color:"#fff", letterSpacing:"-.02em" },
  subtitle: { fontSize:14, color:"#6b7299", marginTop:4 },
  headerMeta: { display:"flex", alignItems:"center", gap:20 },
  metaItem:   { display:"flex", flexDirection:"column", alignItems:"center" },
  metaNum:    { fontSize:22, fontWeight:700, color:"#818cf8" },
  metaLabel:  { fontSize:11, color:"#6b7299", textTransform:"uppercase", letterSpacing:".08em" },
  metaDivider:{ width:1, height:36, background:"#2a2f4a" },

  body: { maxWidth:1200, margin:"0 auto", padding:"28px 32px", width:"100%" },

  controls: {
    display:"flex", gap:24, flexWrap:"wrap", alignItems:"flex-end",
    background:"#151826", border:"1px solid #2a2f4a", borderRadius:12,
    padding:"20px 24px", marginBottom:24,
  },
  controlGroup: { display:"flex", flexDirection:"column", gap:8 },
  label:      { fontSize:11, fontWeight:700, color:"#6b7299", textTransform:"uppercase", letterSpacing:".1em" },
  labelHint:  { fontWeight:400, color:"#3d4266" },
  select: {
    padding:"9px 12px", borderRadius:8, border:"1px solid #2a2f4a",
    background:"#1e2236", color:"#e2e8f8", fontSize:13, minWidth:280, cursor:"pointer",
    outline:"none",
  },
  yearInput: {
    width:78, padding:"9px 8px", border:"1px solid #2a2f4a",
    borderRadius:8, background:"#1e2236", color:"#e2e8f8", fontSize:13,
    textAlign:"center", outline:"none",
  },

  cards: { display:"grid", gridTemplateColumns:"repeat(auto-fit, minmax(200px, 1fr))", gap:16, marginBottom:24 },
  card: {
    background:"#151826", border:"1px solid #2a2f4a", borderRadius:12,
    borderTop:"3px solid", padding:"18px 20px",
    transition:"transform .15s",
  },
  cardTop:     { display:"flex", alignItems:"center", gap:8, marginBottom:12 },
  cardDot:     { width:8, height:8, borderRadius:"50%", flexShrink:0 },
  cardCountry: { fontSize:13, fontWeight:600, color:"#e2e8f8", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" },
  cardValue:   { fontSize:28, fontWeight:800, color:"#fff", letterSpacing:"-.02em", marginBottom:6 },
  cardMeta:    { fontSize:11, color:"#6b7299", marginBottom:4 },
  cardYear:    { color:"#4a5180" },
  cardRegion:  { fontSize:11, color:"#3d4a6e", marginTop:6, borderTop:"1px solid #1e2236", paddingTop:6 },

  chartCard: { background:"#151826", border:"1px solid #2a2f4a", borderRadius:12, overflow:"hidden" },
  chartHeader: {
    display:"flex", justifyContent:"space-between", alignItems:"center",
    padding:"20px 24px", borderBottom:"1px solid #1e2236", flexWrap:"wrap", gap:12,
  },
  chartIcon:  { fontSize:20, marginRight:10 },
  chartTitle: { fontSize:17, fontWeight:700, color:"#e2e8f8" },
  chartUnit:  { fontSize:11, color:"#4a5180", marginLeft:10, background:"#1e2236", padding:"2px 8px", borderRadius:4 },

  tabs: { display:"flex", gap:6 },
  tab: {
    padding:"7px 16px", border:"1px solid #2a2f4a", borderRadius:8,
    background:"transparent", color:"#6b7299", cursor:"pointer", fontSize:12, fontWeight:600,
    transition:"all .15s",
  },
  tabActive: { background:"rgba(99,102,241,.2)", borderColor:"#6366f1", color:"#818cf8" },

  stateBox:  { display:"flex", flexDirection:"column", alignItems:"center", padding:"80px 0", gap:16 },
  stateText: { color:"#6b7299", fontSize:14 },
  spinner: {
    width:32, height:32, border:"3px solid #2a2f4a",
    borderTopColor:"#6366f1", borderRadius:"50%",
    animation:"spin 0.8s linear infinite",
  },
  errorBox: {
    margin:24, padding:"16px 20px", background:"rgba(244,63,94,.1)",
    border:"1px solid rgba(244,63,94,.3)", borderRadius:8, color:"#f43f5e", fontSize:13,
  },
};

// Inject spinner keyframes
const style = document.createElement("style");
style.textContent = `@keyframes spin { to { transform: rotate(360deg); } }
  select:focus, input:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,.2); }
  button:hover { opacity: .85; }`;
document.head.appendChild(style);
