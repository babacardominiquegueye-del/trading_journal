import { useEffect, useState } from "react";
import { api } from "../lib/api";
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Tooltip, Legend } from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const pnlColor = (v) => Number(v) > 0 ? "var(--green)" : Number(v) < 0 ? "var(--red)" : "var(--text2)";
const fmt = (v) => `${Number(v) > 0 ? "+" : ""}${Number(v).toFixed(2)}`;

function WinBar({ rate }) {
  return (
    <div style={{ height: 3, background: "var(--bg3)", borderRadius: 3, overflow: "hidden", marginTop: 5 }}>
      <div style={{ height: "100%", width: `${rate}%`, background: rate >= 50 ? "var(--green)" : "var(--red)", borderRadius: 3, transition: "width 0.5s ease" }} />
    </div>
  );
}

export default function Stats() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [sort, setSort] = useState("trades");

  useEffect(() => {
    api.trades.stats().then(setStats).catch(console.error).finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 40, color: "var(--text3)" }}>Loading...</div>;

  const pairs = [...(stats?.pairs ?? [])].sort((a, b) => {
    if (sort === "pnl") return b.pnl - a.pnl;
    if (sort === "winrate") return parseFloat(b.winRate) - parseFloat(a.winRate);
    return b.trades - a.trades;
  });

  const pairsChartData = {
    labels: pairs.map((p) => p.pair),
    datasets: [{
      data: pairs.map((p) => p.pnl),
      backgroundColor: pairs.map((p) => p.pnl >= 0 ? "rgba(63,185,80,0.7)" : "rgba(248,81,73,0.7)"),
      borderRadius: 4,
    }],
  };

  const chartOpts = {
    responsive: true, maintainAspectRatio: false,
    plugins: { legend: { display: false }, tooltip: { backgroundColor: "#1c2333", borderColor: "#30363d", borderWidth: 1, titleColor: "#8b949e", bodyColor: "#e6edf3", padding: 10 } },
    scales: {
      x: { grid: { color: "rgba(48,54,61,0.5)" }, ticks: { color: "#484f58", font: { family: "'DM Mono',monospace", size: 10 } } },
      y: { grid: { color: "rgba(48,54,61,0.5)" }, ticks: { color: "#484f58", font: { family: "'DM Mono',monospace", size: 10 }, callback: (v) => "$" + v } },
    },
  };

  return (
    <div style={{ padding: "32px 32px", maxWidth: 960 }}>
      <div style={{ marginBottom: 28 }}>
        <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.1em", marginBottom: 5 }}>STATISTICS</div>
        <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Analytics</h1>
      </div>

      {/* Summary */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        {[
          { label: "TOTAL TRADES", value: stats?.totalTrades ?? 0 },
          { label: "WIN RATE", value: `${stats?.winRate ?? 0}%`, color: (stats?.winRate ?? 0) >= 50 ? "var(--green)" : "var(--red)" },
          { label: "TOTAL P&L", value: fmt(stats?.totalPnl ?? 0), color: pnlColor(stats?.totalPnl ?? 0) },
          { label: "AVG R:R", value: stats?.avgRR ?? "—", color: "var(--accent)" },
          { label: "BEST TRADE", value: stats?.bestTrade ? `+$${stats.bestTrade.pnl.toFixed(2)}` : "—", sub: stats?.bestTrade?.pair, color: "var(--green)" },
          { label: "WORST TRADE", value: stats?.worstTrade ? `$${stats.worstTrade.pnl.toFixed(2)}` : "—", sub: stats?.worstTrade?.pair, color: "var(--red)" },
        ].map((s) => (
          <div key={s.label} className="card fade-in" style={{ flex: 1, minWidth: 120, padding: 14 }}>
            <div style={{ fontSize: 9, color: "var(--text3)", letterSpacing: "0.07em", marginBottom: 7 }}>{s.label}</div>
            <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 800, color: s.color || "var(--text)", letterSpacing: "-0.02em" }}>{s.value}</div>
            {s.sub && <div style={{ fontSize: 10, color: "var(--text3)", marginTop: 2 }}>{s.sub}</div>}
          </div>
        ))}
      </div>

      {/* Pairs chart */}
      {pairs.length > 0 && (
        <div className="card fade-in" style={{ marginBottom: 20 }}>
          <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em", marginBottom: 14 }}>PAIRS PERFORMANCE</div>
          <div style={{ height: 200 }}>
            <Bar data={pairsChartData} options={chartOpts} />
          </div>
        </div>
      )}

      {pairs.length === 0 ? (
        <div className="card" style={{ padding: 40, textAlign: "center", color: "var(--text3)" }}>No trades logged yet.</div>
      ) : (
        <>
          <div style={{ display: "flex", gap: 6, marginBottom: 14, alignItems: "center" }}>
            <div style={{ fontSize: 9, color: "var(--text3)", letterSpacing: "0.06em", marginRight: 4 }}>SORT BY</div>
            {[["trades", "Volume"], ["pnl", "P&L"], ["winrate", "Win rate"]].map(([k, l]) => (
              <button key={k} onClick={() => setSort(k)}
                style={{ padding: "4px 10px", borderRadius: "var(--radius)", fontSize: 10, fontFamily: "var(--font-mono)", cursor: "pointer", border: `1px solid ${sort === k ? "var(--accent)" : "var(--border)"}`, background: sort === k ? "var(--accent-dim)" : "transparent", color: sort === k ? "var(--accent)" : "var(--text2)", transition: "all 0.15s" }}>
                {l}
              </button>
            ))}
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))", gap: 12 }}>
            {pairs.map((p) => (
              <div key={p.pair} className="card fade-in" style={{ padding: 16 }}>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                  <div style={{ fontFamily: "var(--font-display)", fontWeight: 800, fontSize: 15 }}>{p.pair}</div>
                  <div style={{ fontSize: 10, color: "var(--text3)" }}>{p.trades} trades</div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 3 }}>
                  <span style={{ fontSize: 9, color: "var(--text3)" }}>WIN RATE</span>
                  <span style={{ fontSize: 11, fontWeight: 600, color: parseFloat(p.winRate) >= 50 ? "var(--green)" : "var(--red)" }}>{p.winRate}%</span>
                </div>
                <WinBar rate={parseFloat(p.winRate)} />
                <div style={{ marginTop: 12, display: "flex", justifyContent: "space-between" }}>
                  <div>
                    <div style={{ fontSize: 9, color: "var(--text3)", marginBottom: 2 }}>TOTAL P&L</div>
                    <div style={{ fontWeight: 700, fontSize: 14, color: pnlColor(p.pnl) }}>{fmt(p.pnl)}</div>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <div style={{ fontSize: 9, color: "var(--text3)", marginBottom: 2 }}>AVG P&L</div>
                    <div style={{ fontWeight: 600, fontSize: 12, color: pnlColor(p.avgPnl) }}>{fmt(p.avgPnl)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
