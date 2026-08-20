import { useState, useEffect } from "react";
import axios from "axios";

export default function StudiosPage() {
  const [studios, setStudios] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingStudio, setEditingStudio] = useState(null);
  const [formData, setFormData] = useState({ name: "", description: "", phone: "", address: "" });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStudios();
  }, []);

  const fetchStudios = async () => {
    try {
      const res = await axios.get("/api/studios");
      setStudios(res.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenAdd = () => {
    setEditingStudio(null);
    setFormData({ name: "", description: "", phone: "", address: "" });
    setShowModal(true);
  };

  const handleOpenEdit = (studio) => {
    setEditingStudio(studio);
    setFormData({
      name: studio.name || "",
      description: studio.description || "",
      phone: studio.phone || "",
      address: studio.address || "",
    });
    setShowModal(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingStudio) {
        await axios.put(`/api/studios/${editingStudio.id}`, formData);
      } else {
        await axios.post("/api/studios", formData);
      }
      setShowModal(false);
      fetchStudios();
    } catch (err) {
      alert(err.response?.data?.message || "Failed to save studio");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this studio?")) return;
    try {
      await axios.delete(`/api/studios/${id}`);
      fetchStudios();
    } catch (err) {
      alert("Failed to delete studio");
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1 className="page-title">Studios Management</h1>
          <p className="page-subtitle">Configure studio locations, contact information, and descriptions</p>
        </div>
        <button className="btn btn-primary" onClick={handleOpenAdd}>
          ➕ Add Studio
        </button>
      </div>

      {loading ? (
        <div style={{ color: "var(--color-text-muted)", padding: "40px", textAlign: "center" }}>Loading studios...</div>
      ) : (
        <div className="data-grid">
          {studios.map((studio) => (
            <div key={studio.id} className="data-card">
              <div>
                <h3>{studio.name}</h3>
                <p className="card-desc">{studio.description || "No description provided."}</p>
                <div className="card-meta">
                  <span>📞 {studio.phone || "N/A"}</span>
                  <span>📍 {studio.address || "N/A"}</span>
                </div>
              </div>
              <div className="card-actions">
                <button className="btn-icon" title="Edit Studio" onClick={() => handleOpenEdit(studio)}>✏️</button>
                <button className="btn-icon danger" title="Delete Studio" onClick={() => handleDelete(studio.id)}>🗑️</button>
              </div>
            </div>
          ))}
          {studios.length === 0 && (
            <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "40px", color: "var(--color-text-muted)" }}>
              No studios created yet. Click "+ Add Studio" to add one!
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2>{editingStudio ? "Edit Studio" : "Add New Studio"}</h2>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Studio Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Apex Photography Studio"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Description</label>
                <input
                  type="text"
                  placeholder="e.g. Main portrait & commercial studio"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Phone Number</label>
                <input
                  type="text"
                  placeholder="+1 555-0192"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Address</label>
                <input
                  type="text"
                  placeholder="123 Creative Way, Suite 100"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary">{editingStudio ? "Update Studio" : "Create Studio"}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
