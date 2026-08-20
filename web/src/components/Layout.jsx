import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import Sidebar from "./Sidebar.jsx";

export default function Layout({ children }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initials = (user?.name || "A")
    .split(" ")
    .map((w) => w[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  return (
    <div className="layout-container">
      <Sidebar />
      <div className="layout-main">
        <header className="topbar">
          <span className="topbar-brand">🎬 Studio Gallery</span>
          <div className="topbar-actions">
            <div className="topbar-user">
              <div className="topbar-avatar">{initials}</div>
              <span>{user?.name || "Admin"}</span>
            </div>
            <button className="btn btn-danger" onClick={handleLogout}>
              Logout
            </button>
          </div>
        </header>
        <main className="layout-content">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
