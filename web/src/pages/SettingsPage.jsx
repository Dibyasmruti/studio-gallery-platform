import { useState } from "react";
import { useAuth } from "../context/AuthContext.jsx";

export default function SettingsPage() {
  const { user } = useAuth();
  const [profile, setProfile] = useState({
    name: user?.name || "Platform Administrator",
    email: user?.email || "admin@example.com",
    studioName: "Apex Photography Studio",
    phone: "+1 (555) 234-5678",
  });
  const [notifications, setNotifications] = useState({
    emailAlerts: true,
    clientSelection: true,
    weeklyReport: false,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Platform Settings</h1>
          <p className="page-subtitle">Manage studio profile, branding, and notification preferences</p>
        </div>
      </div>

      {saved && (
        <div className="success-message">
          ✅ Settings saved successfully!
        </div>
      )}

      <div className="settings-grid">
        {/* Profile & Studio Info */}
        <div className="settings-card">
          <h2>🏢 Studio Profile & Branding</h2>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Studio Name</label>
              <input
                type="text"
                value={profile.studioName}
                onChange={(e) => setProfile({ ...profile, studioName: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Owner / Admin Name</label>
              <input
                type="text"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Contact Email</label>
              <input
                type="email"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </div>
            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="text"
                value={profile.phone}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </div>
            <button type="submit" className="btn btn-primary" style={{ marginTop: "12px" }}>
              💾 Save Changes
            </button>
          </form>
        </div>

        {/* Notifications & Plan */}
        <div style={{ display: "flex", flexDirection: "column", gap: "24px" }}>
          <div className="settings-card">
            <h2>🔔 Notification Preferences</h2>
            <div className="toggle-item">
              <div>
                <strong>Email Alerts</strong>
                <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Receive email notifications on major updates</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={notifications.emailAlerts}
                onChange={(e) => setNotifications({ ...notifications, emailAlerts: e.target.checked })}
              />
            </div>
            <div className="toggle-item">
              <div>
                <strong>Client Selection Alerts</strong>
                <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Notify when a client completes photo selection</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={notifications.clientSelection}
                onChange={(e) => setNotifications({ ...notifications, clientSelection: e.target.checked })}
              />
            </div>
            <div className="toggle-item">
              <div>
                <strong>Weekly Activity Report</strong>
                <p style={{ fontSize: "13px", color: "var(--color-text-muted)" }}>Summary of views, selections, and downloads</p>
              </div>
              <input
                type="checkbox"
                className="toggle-switch"
                checked={notifications.weeklyReport}
                onChange={(e) => setNotifications({ ...notifications, weeklyReport: e.target.checked })}
              />
            </div>
          </div>

          <div className="settings-card plan-card">
            <h2>⭐ Current Plan</h2>
            <div className="plan-badge">PRO STUDIO PLAN</div>
            <p style={{ marginTop: "12px", color: "var(--color-text-muted)", fontSize: "14px" }}>
              Unlimited galleries, 1 TB Cloudflare R2 storage, multi-client proofing & Android app access.
            </p>
            <div style={{ marginTop: "16px", fontSize: "13px", color: "var(--color-accent)" }}>
              Renewal Date: September 1, 2026
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
