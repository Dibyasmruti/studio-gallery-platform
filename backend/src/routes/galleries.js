const express = require("express");
const router = express.Router();

let galleries = [
  {
    id: 1,
    title: "Summer Wedding 2026",
    clientName: "John & Sarah Doe",
    status: "shared", // draft, shared, submitted, completed
    photoCount: 10,
    selectionLimit: 5,
    submittedByClient: false,
    isFinalDelivered: false,
    thumbnailColor: "#7c3aed",
    createdAt: "2026-08-02",
  },
  {
    id: 2,
    title: "Portrait Session - Michael",
    clientName: "Michael Smith",
    status: "submitted",
    photoCount: 8,
    selectionLimit: 3,
    submittedByClient: true,
    isFinalDelivered: false,
    thumbnailColor: "#06b6d4",
    createdAt: "2026-08-04",
  },
  {
    id: 3,
    title: "Fashion Shoot - Emma",
    clientName: "Emma Watson",
    status: "draft",
    photoCount: 6,
    selectionLimit: 4,
    submittedByClient: false,
    isFinalDelivered: false,
    thumbnailColor: "#34d399",
    createdAt: "2026-08-06",
  },
];

let galleryPhotos = {
  1: [
    { id: 101, name: "WED_RAW_01.jpg", color: "hsl(230, 70%, 45%)", selected: true, remark: "", isEdited: false },
    { id: 102, name: "WED_RAW_02.jpg", color: "hsl(260, 65%, 50%)", selected: true, remark: "", isEdited: false },
    { id: 103, name: "WED_RAW_03.jpg", color: "hsl(290, 70%, 45%)", selected: false, remark: "", isEdited: false },
    { id: 104, name: "WED_RAW_04.jpg", color: "hsl(320, 65%, 50%)", selected: true, remark: "", isEdited: false },
    { id: 105, name: "WED_RAW_05.jpg", color: "hsl(350, 70%, 45%)", selected: true, remark: "", isEdited: false },
    { id: 106, name: "WED_RAW_06.jpg", color: "hsl(20, 65%, 50%)", selected: true, remark: "", isEdited: false },
    { id: 107, name: "WED_RAW_07.jpg", color: "hsl(50, 70%, 45%)", selected: false, remark: "", isEdited: false },
    { id: 108, name: "WED_RAW_08.jpg", color: "hsl(80, 65%, 50%)", selected: false, remark: "", isEdited: false },
    { id: 109, name: "WED_RAW_09.jpg", color: "hsl(110, 70%, 45%)", selected: false, remark: "", isEdited: false },
    { id: 110, name: "WED_RAW_10.jpg", color: "hsl(140, 65%, 50%)", selected: false, remark: "", isEdited: false },
  ],
  2: [
    { id: 201, name: "PORT_RAW_01.jpg", color: "hsl(180, 65%, 50%)", selected: true, remark: "Please smooth skin slightly", isEdited: false },
    { id: 202, name: "PORT_RAW_02.jpg", color: "hsl(210, 65%, 50%)", selected: true, remark: "Love the lighting here!", isEdited: false },
    { id: 203, name: "PORT_RAW_03.jpg", color: "hsl(240, 65%, 50%)", selected: true, remark: "Wider crop if possible", isEdited: false },
    { id: 204, name: "PORT_RAW_04.jpg", color: "hsl(270, 65%, 50%)", selected: false, remark: "", isEdited: false },
  ],
  3: [
    { id: 301, name: "FASH_RAW_01.jpg", color: "hsl(140, 60%, 45%)", selected: false, remark: "", isEdited: false },
    { id: 302, name: "FASH_RAW_02.jpg", color: "hsl(170, 60%, 45%)", selected: false, remark: "", isEdited: false },
  ],
};

let finalPhotos = {
  // Store final edited photos when studio uploads final versions
};

// GET all galleries
router.get("/", (req, res) => {
  const status = req.query.status;
  if (!status || status === "all") return res.json(galleries);
  res.json(galleries.filter((g) => g.status === status));
});

// GET single gallery with raw & edited photo folders
router.get("/:id", (req, res) => {
  const gallery = galleries.find((g) => g.id === parseInt(req.params.id));
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  const rawPhotos = galleryPhotos[gallery.id] || [];
  const editedPhotos = finalPhotos[gallery.id] || [];

  res.json({
    ...gallery,
    rawPhotos,
    editedPhotos,
    photos: gallery.isFinalDelivered ? editedPhotos : rawPhotos,
  });
});

// POST create gallery
router.post("/", (req, res) => {
  const { title, clientName, status, selectionLimit } = req.body;
  if (!title || !clientName) return res.status(400).json({ message: "Title and client name are required" });

  const newId = Date.now();
  const newGallery = {
    id: newId,
    title,
    clientName,
    status: status || "draft",
    selectionLimit: parseInt(selectionLimit) || 5,
    submittedByClient: false,
    isFinalDelivered: false,
    photoCount: 0,
    thumbnailColor: "#a78bfa",
    createdAt: new Date().toISOString().split("T")[0],
  };

  galleries.push(newGallery);
  galleryPhotos[newId] = [];
  res.status(201).json(newGallery);
});

// PUT update gallery settings (title, client, status, selectionLimit)
router.put("/:id", (req, res) => {
  const index = galleries.findIndex((g) => g.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Gallery not found" });

  const { title, clientName, status, selectionLimit } = req.body;
  galleries[index] = {
    ...galleries[index],
    title: title !== undefined ? title : galleries[index].title,
    clientName: clientName !== undefined ? clientName : galleries[index].clientName,
    status: status !== undefined ? status : galleries[index].status,
    selectionLimit: selectionLimit !== undefined ? parseInt(selectionLimit) : galleries[index].selectionLimit,
  };

  res.json(galleries[index]);
});

// POST upload raw photo to gallery (Studio side - Folder 1)
router.post("/:id/photos", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  if (!galleryPhotos[galleryId]) galleryPhotos[galleryId] = [];

  const photoName = req.body.name || `RAW_${galleryPhotos[galleryId].length + 1}.jpg`;
  const newPhoto = {
    id: Date.now(),
    name: photoName,
    color: `hsl(${Math.floor(Math.random() * 360)}, 65%, 45%)`,
    selected: false,
    remark: "",
    isEdited: false,
  };

  galleryPhotos[galleryId].push(newPhoto);
  gallery.photoCount = galleryPhotos[galleryId].length;

  res.status(201).json(newPhoto);
});

// POST upload edited photo to gallery (Studio side - Folder 2)
router.post("/:id/edited-photos", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  if (!finalPhotos[galleryId]) finalPhotos[galleryId] = [];

  const photoName = req.body.name || `EDITED_${finalPhotos[galleryId].length + 1}.jpg`;
  const newPhoto = {
    id: Date.now(),
    name: photoName,
    color: `hsl(${Math.floor(Math.random() * 360)}, 80%, 40%)`,
    selected: true,
    remark: "",
    isEdited: true,
  };

  finalPhotos[galleryId].push(newPhoto);
  gallery.isFinalDelivered = true;
  gallery.status = "completed";

  res.status(201).json(newPhoto);
});

// PUT toggle photo selection (Client side)
router.put("/:id/photos/:photoId/select", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const photoId = parseInt(req.params.photoId);

  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  const photos = galleryPhotos[galleryId] || [];
  const photo = photos.find((p) => p.id === photoId);
  if (!photo) return res.status(404).json({ message: "Photo not found" });

  // Enforce selection limit if selecting a new photo
  const currentSelectedCount = photos.filter((p) => p.selected).length;
  if (!photo.selected && currentSelectedCount >= gallery.selectionLimit) {
    return res.status(400).json({
      message: `Selection limit reached! You can select maximum ${gallery.selectionLimit} photos.`,
    });
  }

  photo.selected = !photo.selected;
  res.json(photo);
});

// PUT submit client selections (Client side)
router.put("/:id/submit-selections", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  gallery.submittedByClient = true;
  gallery.status = "submitted";

  res.json({ message: "Selections submitted successfully!", gallery });
});

// POST deliver final edited photos batch (Studio side)
router.post("/:id/deliver-final", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  const rawSelected = (galleryPhotos[galleryId] || []).filter((p) => p.selected);
  const countToCreate = rawSelected.length > 0 ? rawSelected.length : gallery.selectionLimit || 5;

  finalPhotos[galleryId] = Array.from({ length: countToCreate }).map((_, i) => ({
    id: Date.now() + i,
    name: `EDITED_${rawSelected[i]?.name ? rawSelected[i].name.replace('RAW_', '') : (i + 1) + '.jpg'}`,
    color: `hsl(${((i * 50) + 120) % 360}, 80%, 40%)`,
    selected: true,
    remark: rawSelected[i]?.remark || "",
    isEdited: true,
  }));

  gallery.isFinalDelivered = true;
  gallery.status = "completed";

  res.json({ message: "Final edited photos delivered to client!", gallery, finalPhotos: finalPhotos[galleryId] });
});

// PUT add remark / feedback on a photo
router.put("/:id/photos/:photoId/remark", (req, res) => {
  const galleryId = parseInt(req.params.id);
  const photoId = parseInt(req.params.photoId);
  const { remark } = req.body;

  const gallery = galleries.find((g) => g.id === galleryId);
  if (!gallery) return res.status(404).json({ message: "Gallery not found" });

  let photos = (finalPhotos[galleryId] || []).concat(galleryPhotos[galleryId] || []);
  const photo = photos.find((p) => p.id === photoId);
  if (!photo) return res.status(404).json({ message: "Photo not found" });

  photo.remark = remark || "";
  res.json(photo);
});

// DELETE gallery
router.delete("/:id", (req, res) => {
  const index = galleries.findIndex((g) => g.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Gallery not found" });

  const deleted = galleries.splice(index, 1);
  delete galleryPhotos[deleted[0].id];
  delete finalPhotos[deleted[0].id];
  res.json({ message: "Gallery deleted", gallery: deleted[0] });
});

module.exports = router;
