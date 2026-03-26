import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { api } from "../lib/api";
import {
  Chart as ChartJS, CategoryScale, LinearScale, PointElement,
  LineElement, BarElement, Title, Tooltip, Legend, Filler,
} from "chart.js";
import { Line, Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, BarElement, Title, Tooltip, Legend, Filler);

const fmt = (v) => `${v > 0 ? "+" : ""}${Number(v).toFixed(2)}`;
const pnlColor = (v) => v > 0 ? "var(--green)" : v < 0 ? "var(--red)" : "var(--text2)";

const chartDefaults = {
  responsive: true,
  maintainAspectRatio: false,
  plugins: { legend: { display: false }, tooltip: { backgroundColor: "#1c2333", borderColor: "#30363d", borderWidth: 1, titleColor: "#8b949e", bodyColor: "#e6edf3", padding: 10 } },
  scales: {
    x: { grid: { color: "rgba(48,54,61,0.5)", drawBorder: false }, ticks: { color: "#484f58", font: { family: "'DM Mono',monospace", size: 10 } } },
    y: { grid: { color: "rgba(48,54,61,0.5)", drawBorder: false }, ticks: { color: "#484f58", font: { family: "'DM Mono',monospace", size: 10 }, callback: (v) => "$" + v } },
  },
};

function StatCard({ label, value, sub, color }) {
  return (
    <div className="card fade-in" style={{ flex: 1, minWidth: 150 }}>
      <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em", marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 24, fontWeight: 700, fontFamily: "var(--font-display)", color: color || "var(--text)", letterSpacing: "-0.02em" }}>{value}</div>
      {sub && <div style={{ fontSize: 11, color: "var(--text3)", marginTop: 4 }}>{sub}</div>}
    </div>
  );
}

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [recent, setRecent] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.trades.stats(), api.trades.list({ limit: 6 })])
      .then(([s, t]) => { setStats(s); setRecent(t.trades); })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div style={{ padding: 40, color: "var(--text3)" }}>Loading...</div>;

  const cumData = {
    labels: stats?.cumulativePnl?.map((d) => d.date.slice(5)) ?? [],
    datasets: [{
      data: stats?.cumulativePnl?.map((d) => d.pnl) ?? [],
      borderColor: "#58a6ff",
      backgroundColor: "rgba(88,166,255,0.08)",
      borderWidth: 2,
      pointRadius: 3,
      pointBackgroundColor: "#58a6ff",
      fill: true,
      tension: 0.35,
    }],
  };

  const pairsData = {
    labels: stats?.pairs?.map((p) => p.pair) ?? [],
    datasets: [{
      data: stats?.pairs?.map((p) => p.pnl) ?? [],
      backgroundColor: stats?.pairs?.map((p) => p.pnl >= 0 ? "rgba(63,185,80,0.7)" : "rgba(248,81,73,0.7)") ?? [],
      borderRadius: 4,
    }],
  };

  const monthData = {
    labels: stats?.monthlyPnl?.map((m) => m.month.slice(5)) ?? [],
    datasets: [{
      data: stats?.monthlyPnl?.map((m) => m.pnl) ?? [],
      backgroundColor: stats?.monthlyPnl?.map((m) => m.pnl >= 0 ? "rgba(63,185,80,0.7)" : "rgba(248,81,73,0.7)") ?? [],
      borderRadius: 4,
    }],
  };

  return (
    <div style={{ padding: "32px 32px" }}>
      {/* Header */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 28 }}>
        <div>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>
            <span style={{ color: "var(--text)" }}>forex</span><span style={{ color: "var(--accent)" }}>journal</span>
          </div>
        </div>
        <Link to="/journal">
          <button className="btn btn-primary">+ New Trade</button>
        </Link>
      </div>

      {/* Stat cards */}
      <div style={{ display: "flex", gap: 14, flexWrap: "wrap", marginBottom: 24 }}>
        <StatCard
          label="TOTAL P&L"
          value={(stats?.totalPnl >= 0 ? "+ $" : "- $") + Math.abs(stats?.totalPnl ?? 0).toFixed(2)}
          sub={`${stats?.totalTrades ?? 0} trades`}
          color={pnlColor(stats?.totalPnl ?? 0)}
        />
        <StatCard
          label="WIN RATE"
          value={`${stats?.winRate ?? 0}%`}
          sub={`${stats?.wins ?? 0}W / ${stats?.losses ?? 0}L`}
          color={(stats?.winRate ?? 0) >= 50 ? "var(--green)" : "var(--red)"}
        />
        <StatCard
          label="AVG R:R"
          value={stats?.avgRR != null ? stats.avgRR : "—"}
          sub="risk/reward"
          color="var(--text)"
        />
        <StatCard
          label="BEST TRADE"
          value={stats?.bestTrade ? `+$${stats.bestTrade.pnl.toFixed(2)}` : "—"}
          sub={stats?.bestTrade?.pair ?? ""}
          color="var(--green)"
        />
      </div>

      {/* Charts row 1 */}
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 16 }}>
        <div className="card fade-in">
          <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em", marginBottom: 14 }}>CUMULATIVE P&L</div>
          <div style={{ height: 200 }}>
            {(stats?.cumulativePnl?.length ?? 0) > 0
              ? <Line data={cumData} options={chartDefaults} />
              : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text3)", fontSize: 12 }}>No data yet</div>
            }
          </div>
        </div>

        <div className="card fade-in">
          <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em", marginBottom: 14 }}>PAIRS PERFORMANCE</div>
          <div style={{ height: 200 }}>
            {(stats?.pairs?.length ?? 0) > 0
              ? <Bar data={pairsData} options={chartDefaults} />
              : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text3)", fontSize: 12 }}>No data yet</div>
            }
          </div>
        </div>
      </div>

      {/* Chart row 2 */}
      <div className="card fade-in" style={{ marginBottom: 24 }}>
        <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em", marginBottom: 14 }}>MONTHLY P&L BREAKDOWN</div>
        <div style={{ height: 160 }}>
          {(stats?.monthlyPnl?.length ?? 0) > 0
            ? <Bar data={monthData} options={chartDefaults} />
            : <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "100%", color: "var(--text3)", fontSize: 12 }}>No data yet</div>
          }
        </div>
      </div>

      {/* Recent trades */}
      <div style={{ marginBottom: 10, display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.08em" }}>RECENT TRADES</div>
        <Link to="/journal" style={{ fontSize: 11, color: "var(--accent)" }}>View all →</Link>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {recent.length === 0 ? (
          <div style={{ padding: 32, textAlign: "center", color: "var(--text3)" }}>
            No trades yet. <Link to="/journal" style={{ color: "var(--accent)" }}>Add your first trade →</Link>
          </div>
        ) : (
          <table style={{ width: "100%", borderCollapse: "collapse" }}>
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                {["DATE", "PAIR", "DIR", "ENTRY", "EXIT", "R:R", "P&L"].map((h) => (
                  <th key={h} style={{ padding: "10px 14px", textAlign: "left", fontSize: 9, color: "var(--text3)", letterSpacing: "0.08em", fontWeight: 500 }}>{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recent.map((t, i) => (
                <tr key={t.id}
                  style={{ borderBottom: i < recent.length - 1 ? "1px solid var(--border)" : "none" }}
                  onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg2)"}
                  onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                >
                  <td style={{ padding: "10px 14px", color: "var(--text3)", fontSize: 11 }}>{new Date(t.tradeDate).toLocaleDateString()}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 600 }}>{t.pair}</td>
                  <td style={{ padding: "10px 14px" }}><span className={`tag tag-${t.direction.toLowerCase()}`}>{t.direction}</span></td>
                  <td style={{ padding: "10px 14px", color: "var(--text2)", fontSize: 12 }}>{t.entryPrice.toFixed(4)}</td>
                  <td style={{ padding: "10px 14px", color: "var(--text2)", fontSize: 12 }}>{t.exitPrice.toFixed(4)}</td>
                  <td style={{ padding: "10px 14px", color: "var(--accent)", fontSize: 12 }}>{t.riskReward ?? "—"}</td>
                  <td style={{ padding: "10px 14px", fontWeight: 700, color: pnlColor(t.pnl) }}>{fmt(t.pnl)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
