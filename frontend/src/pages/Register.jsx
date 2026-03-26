import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "", confirm: "" });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (form.password !== form.confirm) { setError("Passwords do not match"); return; }
    if (form.password.length < 6) { setError("Password must be at least 6 characters"); return; }
    setLoading(true);
    try {
      await register(form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: "100vh", display: "flex", alignItems: "center", justifyContent: "center",
      background: "var(--bg)", padding: 24,
    }}>
      <div style={{
        position: "fixed", inset: 0, opacity: 0.03,
        backgroundImage: "linear-gradient(var(--accent) 1px, transparent 1px), linear-gradient(90deg, var(--accent) 1px, transparent 1px)",
        backgroundSize: "40px 40px",
        pointerEvents: "none",
      }} />

      <div className="fade-in" style={{ width: "100%", maxWidth: 380 }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 28, fontWeight: 800, color: "var(--accent)", letterSpacing: "-0.02em" }}>TRADELOG</div>
          <div style={{ color: "var(--text3)", fontSize: 12, marginTop: 6, letterSpacing: "0.08em" }}>TRADING JOURNAL</div>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 700, marginBottom: 24 }}>
            Create account
          </h1>

          {error && (
            <div style={{
              background: "var(--red-dim)", border: "1px solid rgba(255,77,106,0.3)",
              color: "var(--red)", padding: "10px 14px", borderRadius: "var(--radius)",
              fontSize: 13, marginBottom: 20,
            }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: 16 }}>
            <div>
              <label style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>EMAIL</label>
              <input type="email" placeholder="you@example.com" value={form.email} onChange={(e) => setForm(f => ({ ...f, email: e.target.value }))} required autoFocus />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>PASSWORD</label>
              <input type="password" placeholder="Min. 6 characters" value={form.password} onChange={(e) => setForm(f => ({ ...f, password: e.target.value }))} required />
            </div>
            <div>
              <label style={{ fontSize: 11, color: "var(--text3)", letterSpacing: "0.06em", display: "block", marginBottom: 6 }}>CONFIRM PASSWORD</label>
              <input type="password" placeholder="••••••••" value={form.confirm} onChange={(e) => setForm(f => ({ ...f, confirm: e.target.value }))} required />
            </div>
            <button className="btn btn-primary" type="submit" disabled={loading} style={{ width: "100%", justifyContent: "center", marginTop: 8, height: 44 }}>
              {loading ? "Creating account..." : "Create account →"}
            </button>
          </form>

          <p style={{ textAlign: "center", marginTop: 24, fontSize: 12, color: "var(--text3)" }}>
            Have an account?{" "}
            <Link to="/login" style={{ color: "var(--accent)" }}>Sign in</Link>
          </p>
        </div>
      </div>
    </div>
  );
}
