import { useState, useEffect } from "react";
import { api } from "../lib/api";

const EMPTY = { pair: "", direction: "LONG", entryPrice: "", exitPrice: "", stopLoss: "", notes: "", tradeDate: new Date().toISOString().split("T")[0] };

export default function TradeModal({ trade, onClose, onSaved }) {
  const [form, setForm] = useState(EMPTY);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (trade) {
      setForm({
        pair: trade.pair, direction: trade.direction,
        entryPrice: trade.entryPrice, exitPrice: trade.exitPrice,
        stopLoss: trade.stopLoss ?? "",
        notes: trade.notes || "",
        tradeDate: new Date(trade.tradeDate).toISOString().split("T")[0],
      });
    }
  }, [trade]);

  const set = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const previewPnl = () => {
    const e = parseFloat(form.entryPrice), x = parseFloat(form.exitPrice);
    if (isNaN(e) || isNaN(x)) return null;
    return form.direction === "LONG" ? x - e : e - x;
  };

  const previewRR = () => {
    const e = parseFloat(form.entryPrice), x = parseFloat(form.exitPrice), sl = parseFloat(form.stopLoss);
    if (isNaN(e) || isNaN(x) || isNaN(sl)) return null;
    const risk = Math.abs(e - sl), reward = Math.abs(x - e);
    return risk > 0 ? (reward / risk).toFixed(2) : null;
  };

  const pnl = previewPnl();
  const rr = previewRR();

  const handleSubmit = async (ev) => {
    ev.preventDefault(); setError(""); setLoading(true);
    try {
      if (trade) await api.trades.update(trade.id, form);
      else await api.trades.create(form);
      onSaved(); onClose();
    } catch (err) { setError(err.message); }
    finally { setLoading(false); }
  };

  return (
    <div onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.7)", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100, padding: 24 }}>
      <div className="card fade-in" style={{ width: "100%", maxWidth: 480, padding: 28, position: "relative" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 22 }}>
          <h2 style={{ fontFamily: "var(--font-display)", fontSize: 16, fontWeight: 700 }}>{trade ? "Edit trade" : "New trade"}</h2>
          <button onClick={onClose} style={{ background: "none", color: "var(--text3)", fontSize: 20, cursor: "pointer" }}>×</button>
        </div>

        {error && <div style={{ background: "var(--red-dim)", color: "var(--red)", padding: "8px 12px", borderRadius: "var(--radius)", fontSize: 12, marginBottom: 16, border: "1px solid rgba(248,81,73,0.3)" }}>{error}</div>}

        <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>PAIR</label>
              <input value={form.pair} onChange={set("pair")} placeholder="EUR/USD" required style={{ textTransform: "uppercase" }} />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>DIRECTION</label>
              <select value={form.direction} onChange={set("direction")}>
                <option value="LONG">LONG</option>
                <option value="SHORT">SHORT</option>
              </select>
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>ENTRY</label>
              <input type="number" step="any" value={form.entryPrice} onChange={set("entryPrice")} placeholder="0.00" required />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>EXIT</label>
              <input type="number" step="any" value={form.exitPrice} onChange={set("exitPrice")} placeholder="0.00" required />
            </div>
            <div>
              <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>STOP LOSS</label>
              <input type="number" step="any" value={form.stopLoss} onChange={set("stopLoss")} placeholder="optional" />
            </div>
          </div>

          {(pnl !== null || rr !== null) && (
            <div style={{ display: "flex", gap: 10 }}>
              {pnl !== null && (
                <div style={{ flex: 1, padding: "8px 12px", borderRadius: "var(--radius)", background: pnl > 0 ? "var(--green-dim)" : pnl < 0 ? "var(--red-dim)" : "var(--bg2)", border: `1px solid ${pnl > 0 ? "rgba(63,185,80,0.3)" : pnl < 0 ? "rgba(248,81,73,0.3)" : "var(--border)"}` }}>
                  <div style={{ fontSize: 9, color: "var(--text3)", letterSpacing: "0.05em", marginBottom: 2 }}>P&L</div>
                  <div style={{ fontWeight: 700, color: pnl > 0 ? "var(--green)" : pnl < 0 ? "var(--red)" : "var(--text2)" }}>{pnl > 0 ? "+" : ""}{pnl.toFixed(4)}</div>
                </div>
              )}
              {rr !== null && (
                <div style={{ flex: 1, padding: "8px 12px", borderRadius: "var(--radius)", background: "var(--bg2)", border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 9, color: "var(--text3)", letterSpacing: "0.05em", marginBottom: 2 }}>R:R RATIO</div>
                  <div style={{ fontWeight: 700, color: "var(--accent)" }}>{rr}</div>
                </div>
              )}
            </div>
          )}

          <div>
            <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>DATE</label>
            <input type="date" value={form.tradeDate} onChange={set("tradeDate")} required />
          </div>
          <div>
            <label style={{ fontSize: 10, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 5 }}>NOTES</label>
            <textarea value={form.notes} onChange={set("notes")} placeholder="Strategy, observations..." rows={2} style={{ resize: "vertical" }} />
          </div>

          <div style={{ display: "flex", gap: 10, marginTop: 4 }}>
            <button type="button" onClick={onClose} className="btn btn-ghost" style={{ flex: 1, justifyContent: "center" }}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={loading} style={{ flex: 2, justifyContent: "center" }}>
              {loading ? "Saving..." : trade ? "Update trade" : "+ Log trade"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
