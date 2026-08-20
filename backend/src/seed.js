// seed.js – creates an initial admin user and demo data
// -----------------------------------------------------
// Run with: `npm run seed` (or `yarn seed`)
// Assumes a Prisma schema with models: User, Studio, Client, Gallery, Photo (or similar).
// Adjust model/field names if your schema differs.

const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
require("dotenv").config();

const prisma = new PrismaClient();

// ---------- Configuration ----------
const ADMIN_EMAIL = "admin@example.com";
const ADMIN_PASSWORD = "ChangeMe123!"; // change after first login
const ADMIN_NAME = "Platform Administrator";

async function createAdmin() {
  const existing = await prisma.user.findUnique({
    where: { email: ADMIN_EMAIL },
  });
  if (existing) {
    console.log(`🔑 Admin user already exists (id: ${existing.id})`);
    return existing;
  }

  const hashed = await bcrypt.hash(ADMIN_PASSWORD, 10);
  const admin = await prisma.user.create({
    data: {
      email: ADMIN_EMAIL,
      name: ADMIN_NAME,
      passwordHash: hashed,
      role: "ADMIN", // adjust enum/value according to your schema
    },
  });
  console.log(`✅ Created admin user (id: ${admin.id})`);
  return admin;
}

async function createDemoStudio(adminId) {
  const studio = await prisma.studio.create({
    data: {
      name: "Demo Studio",
      description: "A sample studio for demo purposes",
      ownerId: adminId, // assuming relation field ownerId
    },
  });
  console.log(`🏢 Created demo studio (id: ${studio.id})`);
  return studio;
}

async function createDemoClient(studioId) {
  const client = await prisma.client.create({
    data: {
      name: "Demo Client",
      email: "client@example.com",
      studioId: studioId,
    },
  });
  console.log(`👤 Created demo client (id: ${client.id})`);
  return client;
}

async function createDemoGallery(clientId) {
  const gallery = await prisma.gallery.create({
    data: {
      title: "Demo Gallery",
      clientId: clientId,
      // add any required fields here
    },
  });
  console.log(`🖼️ Created demo gallery (id: ${gallery.id})`);
  return gallery;
}

async function main() {
  try {
    const admin = await createAdmin();
    const studio = await createDemoStudio(admin.id);
    const client = await createDemoClient(studio.id);
    await createDemoGallery(client.id);
    console.log("✅ Seed script finished successfully.");
  } catch (e) {
    console.error("❌ Seed script failed:", e);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

main();
