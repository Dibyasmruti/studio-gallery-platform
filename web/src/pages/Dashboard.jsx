import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ galleriesCount: 0, clientsCount: 0, photosSelectedCount: 0, pendingCount: 0 });

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const [galleriesRes, clientsRes] = await Promise.all([
        axios.get("/api/galleries"),
        axios.get("/api/clients"),
      ]);

      const galleries = galleriesRes.data || [];
      const clients = clientsRes.data || [];

      const totalPhotos = galleries.reduce((acc, g) => acc + (g.photoCount || 0), 0);
      const pending = galleries.filter((g) => g.status === "shared" || g.status === "draft").length;

      setStats({
        galleriesCount: galleries.length,
        clientsCount: clients.length,
        photosSelectedCount: totalPhotos,
        pendingCount: pending,
      });
    } catch (err) {
      console.error("Failed to load dashboard stats", err);
    }
  };

  return (
    <div className="page-container">
      {/* Welcome */}
      <div className="dashboard-welcome">
        <h1>Welcome back, {user?.name?.split(" ")[0] || "Admin"} 👋</h1>
        <p>Here's what's happening with your studio today.</p>
      </div>

      {/* Stats */}
      <div className="stats-grid">
        <div className="stat-card" onClick={() => navigate("/galleries")}>
          <div className="stat-icon purple">📸</div>
          <div className="stat-value">{stats.galleriesCount}</div>
          <div className="stat-label">Total Galleries</div>
        </div>
        <div className="stat-card" onClick={() => navigate("/clients")}>
          <div className="stat-icon cyan">👥</div>
          <div className="stat-value">{stats.clientsCount}</div>
          <div className="stat-label">Active Clients</div>
        </div>
        <div className="stat-card" onClick={() => navigate("/galleries")}>
          <div className="stat-icon green">✅</div>
          <div className="stat-value">{stats.photosSelectedCount}</div>
          <div className="stat-label">Photos Uploaded</div>
        </div>
        <div className="stat-card" onClick={() => navigate("/galleries")}>
          <div className="stat-icon amber">⏳</div>
          <div className="stat-value">{stats.pendingCount}</div>
          <div className="stat-label">Pending Deliveries</div>
        </div>
      </div>

      {/* Quick Actions */}
      <h2 className="section-title">Quick Actions</h2>
      <div className="quick-actions">
        <div className="action-card" onClick={() => navigate("/galleries")}>
          <div className="action-icon">📁</div>
          <h3>New Gallery</h3>
          <p>Create a new client gallery</p>
        </div>
        <div className="action-card" onClick={() => navigate("/galleries")}>
          <div className="action-icon">⬆️</div>
          <h3>Upload Photos</h3>
          <p>Add photos to a gallery</p>
        </div>
        <div className="action-card" onClick={() => navigate("/clients")}>
          <div className="action-icon">👤</div>
          <h3>Add Client</h3>
          <p>Register a new client</p>
        </div>
        <div className="action-card" onClick={() => navigate("/settings")}>
          <div className="action-icon">📊</div>
          <h3>View Settings</h3>
          <p>Studio & profile settings</p>
        </div>
      </div>
    </div>
  );
}
