import { NavLink } from "react-router-dom";
import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function Sidebar() {
  const [collapsed, setCollapsed] = useState(false);
  const { user } = useAuth();

  const role = user?.role || "ADMIN";

  const allNavItems = [
    { path: "/dashboard", label: "Dashboard", icon: "📊", roles: ["ADMIN", "STUDIO"] },
    { path: "/studios", label: "Studios", icon: "🏢", roles: ["ADMIN"] },
    { path: "/clients", label: "Clients", icon: "👥", roles: ["ADMIN", "STUDIO"] },
    { path: "/galleries", label: "Galleries", icon: "📸", roles: ["ADMIN", "STUDIO"] },
    { path: `/galleries/${user?.clientGalleryId || 1}`, label: "My Proofing Gallery", icon: "🖼️", roles: ["CLIENT"] },
    { path: "/settings", label: "Settings", icon: "⚙️", roles: ["ADMIN", "STUDIO"] },
  ];

  const navItems = allNavItems.filter((item) => item.roles.includes(role));

  return (
    <aside className={`sidebar ${collapsed ? "collapsed" : ""}`}>
      <div className="sidebar-header">
        {!collapsed && <span className="sidebar-brand">🎬 Studio</span>}
        <button className="sidebar-toggle" onClick={() => setCollapsed(!collapsed)}>
          {collapsed ? "▶" : "◀"}
        </button>
      </div>
      <nav className="sidebar-nav">
        {navItems.map((item) => (
          <NavLink
            key={item.path}
            to={item.path}
            className={({ isActive }) => `sidebar-link ${isActive ? "active" : ""}`}
            title={collapsed ? item.label : ""}
          >
            <span className="sidebar-icon">{item.icon}</span>
            {!collapsed && <span className="sidebar-label">{item.label}</span>}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
