const express = require("express");
const router = express.Router();

let studios = [
  { id: 1, name: "Apex Photography Studio", description: "Main studio space for portraits & commercial shoots", phone: "+1 555-0192", address: "123 Creative Way, Suite 100", createdAt: "2026-08-01" },
  { id: 2, name: "Luna Films Studio", description: "Videography & cinematic production space", phone: "+1 555-0144", address: "456 Media Blvd, Studio B", createdAt: "2026-08-03" },
  { id: 3, name: "Vivid Moments Loft", description: "Natural light loft studio for weddings & events", phone: "+1 555-0188", address: "789 Daylight Ave, 4th Floor", createdAt: "2026-08-05" },
];

// GET all studios
router.get("/", (req, res) => {
  res.json(studios);
});

// GET single studio
router.get("/:id", (req, res) => {
  const studio = studios.find((s) => s.id === parseInt(req.params.id));
  if (!studio) return res.status(404).json({ message: "Studio not found" });
  res.json(studio);
});

// POST create studio
router.post("/", (req, res) => {
  const { name, description, phone, address } = req.body;
  if (!name) return res.status(400).json({ message: "Studio name is required" });

  const newStudio = {
    id: Date.now(),
    name,
    description: description || "",
    phone: phone || "",
    address: address || "",
    createdAt: new Date().toISOString().split("T")[0],
  };

  studios.push(newStudio);
  res.status(201).json(newStudio);
});

// PUT update studio
router.put("/:id", (req, res) => {
  const studioIndex = studios.findIndex((s) => s.id === parseInt(req.params.id));
  if (studioIndex === -1) return res.status(404).json({ message: "Studio not found" });

  const { name, description, phone, address } = req.body;
  studios[studioIndex] = {
    ...studios[studioIndex],
    name: name !== undefined ? name : studios[studioIndex].name,
    description: description !== undefined ? description : studios[studioIndex].description,
    phone: phone !== undefined ? phone : studios[studioIndex].phone,
    address: address !== undefined ? address : studios[studioIndex].address,
  };

  res.json(studios[studioIndex]);
});

// DELETE studio
router.delete("/:id", (req, res) => {
  const studioIndex = studios.findIndex((s) => s.id === parseInt(req.params.id));
  if (studioIndex === -1) return res.status(404).json({ message: "Studio not found" });

  const deleted = studios.splice(studioIndex, 1);
  res.json({ message: "Studio deleted", studio: deleted[0] });
});

module.exports = router;
