import { NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const NAV_ITEMS = [
  { to: "/dashboard", label: "Dashboard", icon: "📊", roles: ["admin", "doctor", "patient"] },
  { to: "/appointments", label: "Appointments", icon: "📅", roles: ["admin", "doctor", "patient"] },
  { to: "/doctors", label: "Doctors", icon: "🩺", roles: ["admin", "patient"] },
  { to: "/patients", label: "Patients", icon: "🧑‍⚕️", roles: ["admin", "doctor"] },
  { to: "/prescriptions", label: "Prescriptions", icon: "💊", roles: ["admin", "doctor", "patient"] },
];

function initials(name) {
  return name
    .split(" ")
    .map((p) => p[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const items = NAV_ITEMS.filter((item) => item.roles.includes(user.role));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="sidebar-brand">
          <span className="sidebar-logo">⚕</span>
          <span>MediCare</span>
        </div>
        <nav className="sidebar-nav">
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) => "sidebar-link" + (isActive ? " active" : "")}
            >
              <span className="sidebar-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <p>Healthcare Management System</p>
        </div>
      </aside>

      <div className="app-main">
        <header className="topbar">
          <div className="topbar-title">Healthcare Management System</div>
          <div className="topbar-user">
            <div className="avatar">{initials(user.full_name || "U")}</div>
            <div className="topbar-user-info">
              <strong>{user.full_name}</strong>
              <span className={`role-badge role-${user.role}`}>{user.role}</span>
            </div>
            <button className="btn btn-outline" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="app-content">{children}</main>
      </div>
    </div>
  );
}
