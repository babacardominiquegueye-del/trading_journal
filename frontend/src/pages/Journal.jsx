import { useEffect, useState, useCallback } from "react";
import { api } from "../lib/api";
import TradeModal from "../components/TradeModal";

const fmt = (v) => `${v > 0 ? "+" : ""}${v.toFixed(2)}`;
const pnlColor = (v) => v > 0 ? "var(--green)" : v < 0 ? "var(--red)" : "var(--text2)";

export default function Journal() {
  const [trades, setTrades] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [filter, setFilter] = useState({ pair: "", direction: "" });
  const [deleteId, setDeleteId] = useState(null);
  const limit = 15;

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, limit };
      if (filter.pair) params.pair = filter.pair;
      if (filter.direction) params.direction = filter.direction;
      const res = await api.trades.list(params);
      setTrades(res.trades); setTotal(res.total);
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [page, filter]);

  useEffect(() => { load(); }, [load]);

  const handleDelete = async (id) => {
    try { await api.trades.delete(id); setDeleteId(null); load(); }
    catch (err) { console.error(err); }
  };

  const totalPages = Math.ceil(total / limit);

  return (
    <div style={{ padding: "32px 32px" }}>
      <div style={{ display: "flex", alignItems: "flex-end", justifyContent: "space-between", marginBottom: 24 }}>
        <div>
          <div style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.1em", marginBottom: 4 }}>JOURNAL</div>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 22, fontWeight: 800, letterSpacing: "-0.02em" }}>Trades</h1>
        </div>
        <button className="btn btn-primary" onClick={() => setModal("new")}>+ New Trade</button>
      </div>

      <div style={{ display: "flex", gap: 10, marginBottom: 16, alignItems: "center" }}>
        <input placeholder="Filter by pair..." value={filter.pair}
          onChange={(e) => { setFilter(f => ({ ...f, pair: e.target.value })); setPage(1); }}
          style={{ maxWidth: 180 }} />
        <select value={filter.direction}
          onChange={(e) => { setFilter(f => ({ ...f, direction: e.target.value })); setPage(1); }}
          style={{ maxWidth: 130 }}>
          <option value="">All directions</option>
          <option value="LONG">Long</option>
          <option value="SHORT">Short</option>
        </select>
        {(filter.pair || filter.direction) && (
          <button className="btn btn-ghost btn-sm" onClick={() => { setFilter({ pair: "", direction: "" }); setPage(1); }}>Clear</button>
        )}
        <div style={{ marginLeft: "auto", fontSize: 11, color: "var(--text3)" }}>{total} trade{total !== 1 ? "s" : ""}</div>
      </div>

      <div className="card" style={{ padding: 0, overflow: "hidden" }}>
        {loading ? (
          <div style={{ padding: 32, textAlign: "center", color: "var(--text3)" }}>Loading...</div>
        ) : trades.length === 0 ? (
          <div style={{ padding: 40, textAlign: "center", color: "var(--text3)" }}>
            No trades found. <button onClick={() => setModal("new")} style={{ background: "none", color: "var(--accent)", cursor: "pointer", fontSize: "inherit" }}>Add one →</button>
          </div>
        ) : (
          <>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ borderBottom: "1px solid var(--border)" }}>
                  {["DATE", "PAIR", "DIR", "ENTRY", "EXIT", "STOP", "R:R", "P&L", "NOTES", ""].map((h, i) => (
                    <th key={i} style={{ padding: "10px 14px", textAlign: "left", fontSize: 9, color: "var(--text3)", letterSpacing: "0.08em", fontWeight: 500, whiteSpace: "nowrap" }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {trades.map((t, i) => (
                  <tr key={t.id}
                    style={{ borderBottom: i < trades.length - 1 ? "1px solid var(--border)" : "none" }}
                    onMouseEnter={(e) => e.currentTarget.style.background = "var(--bg2)"}
                    onMouseLeave={(e) => e.currentTarget.style.background = "transparent"}
                  >
                    <td style={{ padding: "10px 14px", color: "var(--text3)", fontSize: 11, whiteSpace: "nowrap" }}>{new Date(t.tradeDate).toLocaleDateString()}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 600 }}>{t.pair}</td>
                    <td style={{ padding: "10px 14px" }}><span className={`tag tag-${t.direction.toLowerCase()}`}>{t.direction}</span></td>
                    <td style={{ padding: "10px 14px", color: "var(--text2)", fontSize: 12 }}>{t.entryPrice.toFixed(4)}</td>
                    <td style={{ padding: "10px 14px", color: "var(--text2)", fontSize: 12 }}>{t.exitPrice.toFixed(4)}</td>
                    <td style={{ padding: "10px 14px", color: "var(--text3)", fontSize: 12 }}>{t.stopLoss?.toFixed(4) ?? "—"}</td>
                    <td style={{ padding: "10px 14px", color: "var(--accent)", fontSize: 12 }}>{t.riskReward ?? "—"}</td>
                    <td style={{ padding: "10px 14px", fontWeight: 700, color: pnlColor(t.pnl), whiteSpace: "nowrap" }}>{fmt(t.pnl)}</td>
                    <td style={{ padding: "10px 14px", color: "var(--text3)", fontSize: 11, maxWidth: 160, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.notes || "—"}</td>
                    <td style={{ padding: "10px 14px" }}>
                      <div style={{ display: "flex", gap: 5 }}>
                        <button className="btn btn-ghost btn-sm" onClick={() => setModal(t)}>Edit</button>
                        <button className="btn btn-danger btn-sm" onClick={() => setDeleteId(t.id)}>Del</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {totalPages > 1 && (
              <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: 8, padding: 14, borderTop: "1px solid var(--border)" }}>
                <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
                <span style={{ fontSize: 11, color: "var(--text3)" }}>Page {page} of {totalPages}</span>
                <button className="btn btn-ghost btn-sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}>Next →</button>
              </div>
            )}
          </>
        )}
      </div>

      {modal && <TradeModal trade={modal === "new" ? null : modal} onClose={() => setModal(null)} onSaved={load} />}

      {deleteId && (
        <div onClick={() => setDeleteId(null)} style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100 }}>
          <div className="card fade-in" style={{ padding: 26, maxWidth: 320, width: "100%" }} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontFamily: "var(--font-display)", fontWeight: 700, marginBottom: 10 }}>Delete trade?</h3>
            <p style={{ color: "var(--text2)", fontSize: 12, marginBottom: 20 }}>This action cannot be undone.</p>
            <div style={{ display: "flex", gap: 10 }}>
              <button className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }} onClick={() => setDeleteId(null)}>Cancel</button>
              <button className="btn btn-danger" style={{ flex: 1, justifyContent: "center" }} onClick={() => handleDelete(deleteId)}>Delete</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
