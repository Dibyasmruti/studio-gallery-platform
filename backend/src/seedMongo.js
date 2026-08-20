require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");
const Studio = require("./models/Studio");
const Client = require("./models/Client");
const Gallery = require("./models/Gallery");
const Photo = require("./models/Photo");

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB Atlas for Seeding...");

    // Clear existing data
    await User.deleteMany({});
    await Studio.deleteMany({});
    await Client.deleteMany({});
    await Gallery.deleteMany({});
    await Photo.deleteMany({});

    // Seed Users
    const users = await User.create([
      {
        email: "admin@example.com",
        password: "ChangeMe123!",
        name: "Platform Administrator",
        role: "ADMIN",
        studioName: "All Studios",
      },
      {
        email: "studio@example.com",
        password: "Studio123!",
        name: "Apex Studio Manager",
        role: "STUDIO",
        studioName: "Apex Photography Studio",
      },
      {
        email: "john@example.com",
        password: "Client123!",
        name: "John Doe",
        role: "CLIENT",
        clientGalleryId: "1",
      },
    ]);
    console.log(`✅ Seeded ${users.length} Users`);

    // Seed Studios
    const studios = await Studio.create([
      { name: "Apex Photography Studio", description: "Main studio space for portraits & commercial shoots", phone: "+1 555-0192", address: "123 Creative Way, Suite 100" },
      { name: "Luna Films Studio", description: "Videography & cinematic production space", phone: "+1 555-0144", address: "456 Media Blvd, Studio B" },
      { name: "Vivid Moments Loft", description: "Natural light loft studio for weddings & events", phone: "+1 555-0188", address: "789 Daylight Ave, 4th Floor" },
    ]);
    console.log(`✅ Seeded ${studios.length} Studios`);

    // Seed Clients
    const clients = await Client.create([
      { name: "John & Sarah Doe", email: "john@example.com", phone: "+1 555-0192", studioName: "Apex Photography Studio" },
      { name: "Michael Smith", email: "msmith@example.com", phone: "+1 555-0144", studioName: "Luna Films Studio" },
      { name: "Emma Watson", email: "emma@example.com", phone: "+1 555-0188", studioName: "Vivid Moments Loft" },
      { name: "Robert & Clara Vance", email: "vance@example.com", phone: "+1 555-0122", studioName: "Apex Photography Studio" },
    ]);
    console.log(`✅ Seeded ${clients.length} Clients`);

    // Seed Galleries
    const gallery1 = await Gallery.create({
      _id: "667117b47f7a636420d5197f", // Fixed ID or standard Mongo ID
      title: "Summer Wedding 2026",
      clientName: "John & Sarah Doe",
      status: "shared",
      photoCount: 10,
      selectionLimit: 5,
      submittedByClient: false,
      isFinalDelivered: false,
      thumbnailColor: "#7c3aed",
    });

    const gallery2 = await Gallery.create({
      title: "Portrait Session - Michael",
      clientName: "Michael Smith",
      status: "submitted",
      photoCount: 4,
      selectionLimit: 3,
      submittedByClient: true,
      isFinalDelivered: false,
      thumbnailColor: "#06b6d4",
    });

    console.log("✅ Seeded Galleries");

    // Seed Photos
    const rawPhotos = Array.from({ length: 10 }).map((_, i) => ({
      galleryId: gallery1._id.toString(),
      name: `WED_RAW_${100 + i}.jpg`,
      color: `hsl(${((i * 30) + 220) % 360}, 70%, 45%)`,
      selected: i < 3,
      remark: i === 0 ? "Love the warmth!" : "",
      isEdited: false,
      type: "raw",
    }));

    await Photo.create(rawPhotos);
    console.log("✅ Seeded Photos into MongoDB Atlas");

    console.log("🎉 DATABASE SEEDED SUCCESSFULLY!");
    process.exit(0);
  } catch (err) {
    console.error("Seeding Error:", err.message);
    process.exit(1);
  }
}

seedDatabase();
