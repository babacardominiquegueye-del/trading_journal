import { Outlet, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV = [
  { to: "/", label: "Dashboard", icon: "▦" },
  { to: "/journal", label: "Trades", icon: "≡" },
  { to: "/stats", label: "Analytics", icon: "∿" },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const handleLogout = () => { logout(); navigate("/login"); };

  return (
    <div style={{ display: "flex", height: "100vh", overflow: "hidden" }}>
      <aside style={{ width: 210, minWidth: 210, background: "var(--bg1)", borderRight: "1px solid var(--border)", display: "flex", flexDirection: "column", padding: "24px 0" }}>
        <div style={{ padding: "0 20px 28px" }}>
          <div style={{ fontFamily: "var(--font-display)", fontSize: 18, fontWeight: 800, letterSpacing: "-0.02em" }}>
            <span style={{ color: "var(--text)" }}>forex</span><span style={{ color: "var(--accent)" }}>journal</span>
          </div>
        </div>

        <nav style={{ flex: 1, padding: "0 10px", display: "flex", flexDirection: "column", gap: 2 }}>
          {NAV.map(({ to, label, icon }) => (
            <NavLink key={to} to={to} end={to === "/"}
              style={({ isActive }) => ({
                display: "flex", alignItems: "center", gap: 9,
                padding: "9px 12px", borderRadius: "var(--radius)",
                color: isActive ? "var(--text)" : "var(--text2)",
                background: isActive ? "var(--bg2)" : "transparent",
                fontSize: 13, transition: "all 0.15s", textDecoration: "none",
                borderLeft: isActive ? "2px solid var(--accent)" : "2px solid transparent",
              })}
            >
              <span style={{ fontSize: 15 }}>{icon}</span>{label}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: "16px 20px 0", borderTop: "1px solid var(--border)", marginTop: 16 }}>
          <div style={{ fontSize: 10, color: "var(--text3)", marginBottom: 3, letterSpacing: "0.05em" }}>ACCOUNT</div>
          <div style={{ color: "var(--text2)", fontSize: 11, marginBottom: 10, wordBreak: "break-all" }}>{user?.email}</div>
          <button className="btn btn-ghost btn-sm" onClick={handleLogout} style={{ width: "100%", justifyContent: "center" }}>Sign out</button>
        </div>
      </aside>

      <main style={{ flex: 1, overflow: "auto", background: "var(--bg)" }}>
        <Outlet />
      </main>
    </div>
  );
}
