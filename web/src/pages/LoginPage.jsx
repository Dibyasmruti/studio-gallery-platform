import { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext.jsx";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("ChangeMe123!");
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleRolePreset = (roleEmail, rolePassword) => {
    setEmail(roleEmail);
    setPassword(rolePassword);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const res = await axios.post("/api/auth/login", { email, password });
      const { accessToken, refreshToken, user } = res.data;
      login(accessToken, refreshToken);

      if (user?.role === "CLIENT" && user?.clientGalleryId) {
        navigate(`/galleries/${user.clientGalleryId}`);
      } else {
        navigate("/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="logo">
          <h1>🎬 Studio Gallery</h1>
          <p>Multi-Tenant Studio & Client Delivery SaaS</p>
        </div>

        {/* Quick Role Selection Presets */}
        <div className="role-presets">
          <label style={{ fontSize: "12px", color: "var(--color-text-muted)", display: "block", marginBottom: "8px" }}>
            SELECT DEMO LOGIN ROLE:
          </label>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: "8px", marginBottom: "20px" }}>
            <button
              type="button"
              className={`preset-btn ${email === "admin@example.com" ? "active" : ""}`}
              onClick={() => handleRolePreset("admin@example.com", "ChangeMe123!")}
            >
              👑 Admin
            </button>
            <button
              type="button"
              className={`preset-btn ${email === "studio@example.com" ? "active" : ""}`}
              onClick={() => handleRolePreset("studio@example.com", "Studio123!")}
            >
              🏢 Studio
            </button>
            <button
              type="button"
              className={`preset-btn ${email === "john@example.com" ? "active" : ""}`}
              onClick={() => handleRolePreset("john@example.com", "Client123!")}
            >
              👤 Client
            </button>
          </div>
        </div>

        {error && <div className="error-message">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="email">Email Address</label>
            <input
              id="email"
              type="email"
              placeholder="you@studio.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          <button type="submit" className="btn btn-primary" disabled={loading}>
            {loading ? "Signing in..." : "Sign In to Portal"}
          </button>
        </form>
      </div>
    </div>
  );
}
