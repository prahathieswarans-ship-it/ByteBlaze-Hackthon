// src/components/Layout.jsx
import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { signOut } from "../lib/api";
import {
  IconBlood, IconList, IconPackage, IconHistory, IconLogOut,
} from "./Icons";

const navItems = [
  { to: "/dashboard", label: "Request Queue", Icon: IconList },
  { to: "/inventory", label: "Inventory",     Icon: IconPackage },
  { to: "/history",   label: "History",       Icon: IconHistory },
];

export default function Layout({ children }) {
  const navigate = useNavigate();
  const { bloodBank, user } = useAuth();

  async function handleLogout() {
    await signOut();
    navigate("/login");
  }

  const branchName    = bloodBank?.name    ?? "Your Branch";
  const branchAddress = bloodBank?.location ?? user?.email ?? "";
  const contactPerson = bloodBank?.contact_person ?? "";

  return (
    <div style={{ display: "flex", minHeight: "100vh", background: "#FAF7F2" }}>
      {/* Sidebar */}
      <aside style={{
        width: 220,
        flexShrink: 0,
        borderRight: "1px solid #D8D3CC",
        display: "flex",
        flexDirection: "column",
        background: "#FFFFFF",
        position: "sticky",
        top: 0,
        height: "100vh",
      }}>
        {/* Brand */}
        <div style={{
          padding: "20px 16px 16px",
          borderBottom: "1px solid #D8D3CC",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
            <IconBlood size={18} style={{ color: "#C1272D" }} />
            <span style={{
              fontFamily: "'DM Serif Display', serif",
              fontSize: 18,
              color: "#22292F",
              letterSpacing: "-0.01em",
            }}>
              UyirThuli
            </span>
          </div>
          <p style={{ margin: 0, fontSize: 11, color: "#6E7880", lineHeight: 1.4 }}>
            Blood Bank Dashboard
          </p>
        </div>

        {/* Branch info — live from Supabase */}
        <div style={{
          padding: "12px 16px",
          borderBottom: "1px solid #D8D3CC",
          fontSize: 11,
          color: "#6E7880",
        }}>
          {contactPerson && (
            <div style={{ fontWeight: 600, color: "#22292F", fontSize: 12, marginBottom: 2 }}>
              {contactPerson}
            </div>
          )}
          <div style={{ fontWeight: 500, color: "#22292F", fontSize: 12, marginBottom: 2 }}>
            {branchName}
          </div>
          <div style={{ lineHeight: 1.4 }}>{branchAddress}</div>
        </div>

        {/* Nav */}
        <nav style={{ flex: 1, padding: "8px 0" }}>
          {navItems.map(({ to, label, Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) => `nav-link${isActive ? " active" : ""}`}
            >
              <Icon size={15} />
              {label}
            </NavLink>
          ))}
        </nav>

        {/* Logout */}
        <div style={{ padding: "12px 0", borderTop: "1px solid #D8D3CC" }}>
          <button
            onClick={handleLogout}
            className="nav-link"
            style={{ width: "100%", background: "none", border: "none", cursor: "pointer", textAlign: "left" }}
          >
            <IconLogOut size={15} />
            Sign out
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main style={{ flex: 1, minWidth: 0 }}>
        {children}
      </main>
    </div>
  );
}
