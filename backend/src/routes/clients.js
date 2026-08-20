const express = require("express");
const router = express.Router();

let clients = [
  { id: 1, name: "John & Sarah Doe", email: "john@example.com", phone: "+1 555-0192", studioName: "Apex Photography Studio", createdAt: "2026-08-02" },
  { id: 2, name: "Michael Smith", email: "msmith@example.com", phone: "+1 555-0144", studioName: "Luna Films Studio", createdAt: "2026-08-04" },
  { id: 3, name: "Emma Watson", email: "emma@example.com", phone: "+1 555-0188", studioName: "Vivid Moments Loft", createdAt: "2026-08-06" },
  { id: 4, name: "Robert & Clara Vance", email: "vance@example.com", phone: "+1 555-0122", studioName: "Apex Photography Studio", createdAt: "2026-08-08" },
];

// GET all clients
router.get("/", (req, res) => {
  const search = (req.query.search || "").toLowerCase();
  if (!search) return res.json(clients);

  const filtered = clients.filter(
    (c) =>
      c.name.toLowerCase().includes(search) ||
      c.email.toLowerCase().includes(search) ||
      c.studioName.toLowerCase().includes(search)
  );
  res.json(filtered);
});

// GET single client
router.get("/:id", (req, res) => {
  const client = clients.find((c) => c.id === parseInt(req.params.id));
  if (!client) return res.status(404).json({ message: "Client not found" });
  res.json(client);
});

// POST create client
router.post("/", (req, res) => {
  const { name, email, phone, studioName } = req.body;
  if (!name || !email) return res.status(400).json({ message: "Name and email are required" });

  const newClient = {
    id: Date.now(),
    name,
    email,
    phone: phone || "",
    studioName: studioName || "Apex Photography Studio",
    createdAt: new Date().toISOString().split("T")[0],
  };

  clients.push(newClient);
  res.status(201).json(newClient);
});

// PUT update client
router.put("/:id", (req, res) => {
  const index = clients.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Client not found" });

  const { name, email, phone, studioName } = req.body;
  clients[index] = {
    ...clients[index],
    name: name !== undefined ? name : clients[index].name,
    email: email !== undefined ? email : clients[index].email,
    phone: phone !== undefined ? phone : clients[index].phone,
    studioName: studioName !== undefined ? studioName : clients[index].studioName,
  };

  res.json(clients[index]);
});

// DELETE client
router.delete("/:id", (req, res) => {
  const index = clients.findIndex((c) => c.id === parseInt(req.params.id));
  if (index === -1) return res.status(404).json({ message: "Client not found" });

  const deleted = clients.splice(index, 1);
  res.json({ message: "Client deleted", client: deleted[0] });
});

module.exports = router;
