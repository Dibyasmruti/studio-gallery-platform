import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export default function GalleriesPage() {
  const [galleries, setGalleries] = useState([]);
  const [filterStatus, setFilterStatus] = useState("all");
  const [showModal, setShowModal] = useState(false);
  const [editingGallery, setEditingGallery] = useState(null);
  const [formData, setFormData] = useState({ title: "", clientName: "", status: "draft" });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetchGalleries();
  }, [filterStatus]);

  const fetchGalleries = async () => {
    try {
      const url = filterStatus === "all" ? "/api/galleries" : `/api/galleries?status=${filterStatus}`;
      const res = await axios.get(url);
      setGalleries(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingGallery(null);
    setFormData({ title: "", clientName: "", status: "draft" });
    setShowModal(true);
  };

  const handleOpenEdit = (e, gallery) => {
    e.stopPropagation();
    setEditingGallery(gallery);
    setFormData({
      title: gallery.title || "",
      clientName: gallery.clientName || "",
      status: gallery.status || "draft",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingGallery) {
        await axios.put(`/api/galleries/${editingGallery.id}`, formData);
      } else {
        await axios.post("/api/galleries", formData);
      }
      setShowModal(false);
      fetchGalleries();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save gallery");
    }
  };

  const handleDelete = async (e, id) => {
    e.stopPropagation();
    if (!window.confirm("Are you sure you want to delete this gallery?")) return;
    try {
      await axios.delete(`/api/galleries/${id}`);
      fetchGalleries();
    } catch (err) {
      alert("Failed to delete gallery");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Galleries & Deliveries</h1>
          <p className="page-subtitle">Manage client photo collections, selections, and downloads</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          ➕ New Gallery
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="filter-tabs">
        <button className={`tab-btn ${filterStatus === "all" ? "active" : ""}`} onClick={() => setFilterStatus("all")}>All Galleries</button>
        <button className={`tab-btn ${filterStatus === "draft" ? "active" : ""}`} onClick={() => setFilterStatus("draft")}>Drafts</button>
        <button className={`tab-btn ${filterStatus === "shared" ? "active" : ""}`} onClick={() => setFilterStatus("shared")}>Shared with Client</button>
        <button className={`tab-btn ${filterStatus === "completed" ? "active" : ""}`} onClick={() => setFilterStatus("completed")}>Completed</button>
      </div>

      {/* Galleries Grid */}
      {loading ? (
        <div style={{ color: "var(--color-text-muted)", padding: "40px", textAlign: "center" }}>Loading galleries...</div>
      ) : (
        <div className="galleries-grid">
          {galleries.map((g) => (
            <div key={g.id} className="gallery-card" onClick={() => navigate(`/galleries/${g.id}`)}>
              <div className="gallery-thumb" style={{ background: `linear-gradient(135deg, ${g.thumbnailColor || '#7c3aed'}, #1a1a2e)` }}>
                <span className="gallery-photo-icon">📷</span>
                <span className={`status-badge status-${g.status}`}>{g.status.toUpperCase()}</span>
              </div>
              <div className="gallery-card-body">
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <h3>{g.title}</h3>
                  <div style={{ display: "flex", gap: "4px" }}>
                    <button className="btn-icon" title="Edit Gallery" onClick={(e) => handleOpenEdit(e, g)}>✏️</button>
                    <button className="btn-icon" title="Delete Gallery" onClick={(e) => handleDelete(e, g.id)}>🗑️</button>
                  </div>
                </div>
                <p className="client-name">👤 {g.clientName}</p>
                <div className="gallery-meta">
                  <span>🖼️ {g.photoCount} photos</span>
                  <span>📅 {g.createdAt}</span>
                </div>
              </div>
            </div>
          ))}
          {galleries.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              No galleries found in this filter.
            </div>
          )}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>{editingGallery ? "Edit Gallery" : "Create New Gallery"}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Gallery Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Summer Wedding 2026"
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Client Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John & Sarah Doe"
                  value={formData.clientName}
                  onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  className="form-select"
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                >
                  <option value="draft">Draft</option>
                  <option value="shared">Shared with Client</option>
                  <option value="completed">Completed</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingGallery ? "Update Gallery" : "Create Gallery"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
