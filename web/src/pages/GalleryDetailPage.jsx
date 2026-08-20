import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import axios from "axios";

export default function GalleryDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const [gallery, setGallery] = useState(null);
  const [rawPhotos, setRawPhotos] = useState([]);
  const [editedPhotos, setEditedPhotos] = useState([]);
  const [activeFolderTab, setActiveFolderTab] = useState("raw"); // "raw" or "edited"
  const [selectionLimit, setSelectionLimit] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [activeRemarkPhotoId, setActiveRemarkPhotoId] = useState(null);
  const [remarkText, setRemarkText] = useState("");

  const isClient = user?.role === "CLIENT";
  const isStudioOrAdmin = user?.role === "ADMIN" || user?.role === "STUDIO";

  useEffect(() => {
    fetchGallery();
  }, [id]);

  const fetchGallery = async () => {
    try {
      const res = await axios.get(`/api/galleries/${id}`);
      setGallery(res.data);
      setRawPhotos(res.data.rawPhotos || []);
      setEditedPhotos(res.data.editedPhotos || []);
      setSelectionLimit(res.data.selectionLimit || 5);
    } catch (err) {
      console.error(err);
    }
  };

  const selectedRawCount = rawPhotos.filter((p) => p.selected).length;

  // Toggle photo selection (Client or Studio)
  const toggleSelect = async (photoId) => {
    if (gallery?.submittedByClient && isClient) {
      alert("Selections have already been submitted to the studio!");
      return;
    }

    try {
      await axios.put(`/api/galleries/${id}/photos/${photoId}/select`);
      fetchGallery();
    } catch (err) {
      alert(err.response?.data?.message || "Could not toggle selection");
    }
  };

  // Submit client selections
  const handleSubmitSelections = async () => {
    if (selectedRawCount === 0) {
      alert("Please select at least 1 photo before submitting!");
      return;
    }

    if (!window.confirm(`Submit your ${selectedRawCount} selected photos to the studio?`)) return;

    setSubmitting(true);
    try {
      await axios.put(`/api/galleries/${id}/submit-selections`);
      alert("✅ Your selections have been submitted to the studio!");
      fetchGallery();
    } catch (err) {
      alert("Failed to submit selections");
    } finally {
      setSubmitting(false);
    }
  };

  // Studio delivers final edited photos (Batch upload)
  const handleDeliverFinal = async () => {
    if (!window.confirm("Generate and deliver final edited photos for the client's selections?")) return;

    try {
      await axios.post(`/api/galleries/${id}/deliver-final`);
      alert("✨ Final edited photos generated in Folder 2 & delivered to client!");
      setActiveFolderTab("edited");
      fetchGallery();
    } catch (err) {
      alert("Failed to deliver final photos");
    }
  };

  // Studio uploads raw photo (Folder 1)
  const handleUploadRaw = async () => {
    try {
      const name = `RAW_${Math.floor(100 + Math.random() * 900)}.jpg`;
      await axios.post(`/api/galleries/${id}/photos`, { name });
      fetchGallery();
    } catch (err) {
      alert("Failed to upload raw photo");
    }
  };

  // Studio uploads edited photo directly (Folder 2)
  const handleUploadEdited = async () => {
    try {
      const name = `EDITED_${Math.floor(1000 + Math.random() * 9000)}.jpg`;
      await axios.post(`/api/galleries/${id}/edited-photos`, { name });
      setActiveFolderTab("edited");
      fetchGallery();
    } catch (err) {
      alert("Failed to upload edited photo");
    }
  };

  // Studio updates selection limit
  const handleUpdateLimit = async (newLimit) => {
    setSelectionLimit(newLimit);
    try {
      await axios.put(`/api/galleries/${id}`, { selectionLimit: newLimit });
    } catch (err) {
      console.error(err);
    }
  };

  // Submit remark feedback on photo
  const handleSaveRemark = async (photoId) => {
    try {
      await axios.put(`/api/galleries/${id}/photos/${photoId}/remark`, { remark: remarkText });
      setActiveRemarkPhotoId(null);
      setRemarkText("");
      fetchGallery();
    } catch (err) {
      alert("Failed to save remark");
    }
  };

  // Client view logic:
  // If final delivered -> Client views Folder 2 (Edited Photos)
  // If proofing & submitted -> Client views ONLY selected raw photos from Folder 1
  // If proofing & not submitted -> Client views all raw photos from Folder 1
  let displayedPhotos = [];
  if (isClient) {
    if (gallery?.isFinalDelivered) {
      displayedPhotos = editedPhotos;
    } else if (gallery?.submittedByClient) {
      displayedPhotos = rawPhotos.filter((p) => p.selected);
    } else {
      displayedPhotos = rawPhotos;
    }
  } else {
    // Studio / Admin view: Controlled by activeFolderTab!
    displayedPhotos = activeFolderTab === "edited" ? editedPhotos : rawPhotos;
  }

  return (
    <div className="page-container">
      <button className="btn btn-secondary" onClick={() => navigate("/galleries")} style={{ marginBottom: "20px" }}>
        ⬅️ Back to Galleries
      </button>

      {gallery && (
        <>
          {/* Header */}
          <div className="page-header">
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: "4px" }}>
                <h1 className="page-title">{gallery.title}</h1>
                {gallery.isFinalDelivered ? (
                  <span className="status-badge status-completed">✨ EDITED PHOTOS DELIVERED</span>
                ) : gallery.submittedByClient ? (
                  <span className="status-badge status-shared">📩 CLIENT SUBMITTED SELECTIONS</span>
                ) : (
                  <span className={`status-badge status-${gallery.status}`}>{gallery.status.toUpperCase()}</span>
                )}
              </div>
              <p className="page-subtitle">
                Client: <strong>{gallery.clientName}</strong> • Selection Limit: <strong>{gallery.selectionLimit} Photos</strong>
              </p>
            </div>

            {/* Studio Controls */}
            <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
              {isStudioOrAdmin && (
                <>
                  <button className="btn btn-primary" onClick={handleUploadRaw}>
                    ⬆️ Upload Raw (Folder 1)
                  </button>
                  <button className="btn btn-secondary" onClick={handleUploadEdited}>
                    ✨ Upload Edited (Folder 2)
                  </button>
                  <button className="btn btn-success" onClick={handleDeliverFinal}>
                    🚀 Send Edited Batch to Client
                  </button>
                </>
              )}

              {isClient && !gallery.submittedByClient && !gallery.isFinalDelivered && (
                <button
                  className="btn btn-success"
                  onClick={handleSubmitSelections}
                  disabled={submitting || selectedRawCount === 0}
                  style={{ opacity: selectedRawCount === 0 ? 0.6 : 1 }}
                >
                  ✅ Submit Selections ({selectedRawCount} / {gallery.selectionLimit})
                </button>
              )}
            </div>
          </div>

          {/* Studio 2-Folder Tabs Navigation */}
          {isStudioOrAdmin && (
            <div className="filter-tabs" style={{ marginBottom: "20px" }}>
              <button
                className={`tab-btn ${activeFolderTab === "raw" ? "active" : ""}`}
                onClick={() => setActiveFolderTab("raw")}
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span>📁 1st Folder: RAW Photos</span>
                <span className="badge" style={{ background: "rgba(255,255,255,0.15)", color: "white" }}>{rawPhotos.length}</span>
              </button>
              <button
                className={`tab-btn ${activeFolderTab === "edited" ? "active" : ""}`}
                onClick={() => setActiveFolderTab("edited")}
                style={{ display: "flex", alignItems: "center", gap: "8px" }}
              >
                <span>📁 2nd Folder: EDITED Photos</span>
                <span className="badge" style={{ background: "rgba(52, 211, 153, 0.2)", color: "#34d399" }}>{editedPhotos.length}</span>
              </button>
            </div>
          )}

          {/* Banner Notice for Client */}
          {isClient && gallery.submittedByClient && !gallery.isFinalDelivered && (
            <div className="success-message" style={{ display: "flex", alignItems: "center", gap: "10px", background: "rgba(6, 182, 212, 0.15)", borderColor: "rgba(6, 182, 212, 0.4)", color: "#06b6d4" }}>
              <span>📩</span>
              <div>
                <strong>Selections Submitted!</strong>
                <p style={{ fontSize: "13px", marginTop: "2px" }}>Showing your confirmed {selectedRawCount} selections. The studio is currently editing your photos.</p>
              </div>
            </div>
          )}

          {/* Banner Notice for Final Delivered Client */}
          {isClient && gallery.isFinalDelivered && (
            <div className="success-message" style={{ display: "flex", alignItems: "center", gap: "10px" }}>
              <span>✨</span>
              <div>
                <strong>Final Edited Photos Delivered!</strong>
                <p style={{ fontSize: "13px", marginTop: "2px" }}>Below are your final edited photos. You can view, download, and leave remarks/feedback on each photo.</p>
              </div>
            </div>
          )}

          {/* Selection Limit Controls for Studio */}
          {isStudioOrAdmin && activeFolderTab === "raw" && (
            <div className="settings-card" style={{ marginBottom: "20px", padding: "14px 20px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
              <div>
                <strong>Studio Proofing Controls:</strong>
                <span style={{ fontSize: "13px", color: "var(--color-text-muted)", marginLeft: "8px" }}>Set maximum photo selections allowed for client</span>
              </div>
              <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                <label style={{ fontSize: "13px" }}>Selection Limit:</label>
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={selectionLimit}
                  onChange={(e) => handleUpdateLimit(e.target.value)}
                  style={{ width: "80px", padding: "6px 10px", background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "6px", color: "white" }}
                />
              </div>
            </div>
          )}

          {/* Stats Bar */}
          <div className="stats-bar">
            <div className="stat-pill">Viewing Folder: <strong>{isStudioOrAdmin ? (activeFolderTab === "raw" ? "1st Folder (RAW)" : "2nd Folder (EDITED)") : (gallery.isFinalDelivered ? "Final Edited Photos" : "Raw Proofing")}</strong></div>
            <div className="stat-pill accent">Client Selected: <strong>{selectedRawCount} / {gallery.selectionLimit}</strong></div>
            {isStudioOrAdmin && <div className="stat-pill">Client Status: <strong>{gallery.submittedByClient ? "Submitted ✅" : "Selecting ⏳"}</strong></div>}
          </div>

          {/* Photo Grid */}
          <div className="photo-grid">
            {displayedPhotos.map((photo) => (
              <div
                key={photo.id}
                className={`photo-card ${photo.selected ? "selected" : ""}`}
                style={{ opacity: !photo.selected && isStudioOrAdmin && activeFolderTab === "raw" && gallery.submittedByClient ? 0.4 : 1 }}
              >
                <div
                  className="photo-thumb"
                  style={{ backgroundColor: photo.color || "#7c3aed" }}
                  onClick={() => (!photo.isEdited && toggleSelect(photo.id))}
                >
                  <span className="photo-label">{photo.name}</span>
                  {photo.isEdited && <span className="photo-label" style={{ background: "#10b981", marginTop: "4px" }}>EDITED</span>}

                  <div className={`checkbox-badge ${photo.selected ? "checked" : ""}`}>
                    {photo.selected ? "✓" : ""}
                  </div>
                </div>

                {/* Photo Remark / Feedback Section */}
                <div style={{ padding: "10px", background: "var(--color-card)", borderTop: "1px solid var(--color-border)" }}>
                  {photo.remark ? (
                    <div style={{ fontSize: "12px", color: "var(--color-warning)", marginBottom: "4px" }}>
                      💬 <strong>Remark:</strong> "{photo.remark}"
                    </div>
                  ) : null}

                  {activeRemarkPhotoId === photo.id ? (
                    <div style={{ marginTop: "6px" }}>
                      <input
                        type="text"
                        placeholder="Add remark or revision notes..."
                        value={remarkText}
                        onChange={(e) => setRemarkText(e.target.value)}
                        style={{ width: "100%", padding: "6px 8px", fontSize: "12px", background: "var(--color-bg)", border: "1px solid var(--color-border)", borderRadius: "4px", color: "white", marginBottom: "6px" }}
                      />
                      <div style={{ display: "flex", gap: "6px" }}>
                        <button className="btn btn-primary" style={{ padding: "4px 10px", fontSize: "11px" }} onClick={() => handleSaveRemark(photo.id)}>
                          Save
                        </button>
                        <button className="btn btn-secondary" style={{ padding: "4px 10px", fontSize: "11px" }} onClick={() => setActiveRemarkPhotoId(null)}>
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      className="btn-icon"
                      style={{ fontSize: "12px", color: "var(--color-accent)", display: "flex", alignItems: "center", gap: "4px" }}
                      onClick={() => {
                        setActiveRemarkPhotoId(photo.id);
                        setRemarkText(photo.remark || "");
                      }}
                    >
                      💬 {photo.remark ? "Edit Remark" : "Add Remark"}
                    </button>
                  )}
                </div>
              </div>
            ))}

            {displayedPhotos.length === 0 && (
              <div style={{ gridColumn: "1/-1", textAlign: "center", padding: "60px 20px", color: "var(--color-text-muted)" }}>
                No photos in this folder yet.
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}
