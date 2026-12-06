import Database from "better-sqlite3";
import fs from "node:fs";
import path from "node:path";

const databasePath = path.join(process.cwd(), "data", "nursery.db");
let database;

const nurseries = [
  {
    name: "Talagang Garden Nursery",
    area: "Talagang Bazaar",
    address: "Main Talagang–Chakwal Road, Talagang",
    phone: "+92 300 0001001",
    rating: 4.8,
    lat: 32.9319,
    lng: 72.4197,
    open_hours: "Mon–Sat, 9:00 AM–8:00 PM",
  },
  {
    name: "Roots & Shoots Talagang",
    area: "Talagang City",
    address: "College Road, Talagang",
    phone: "+92 321 0001002",
    rating: 4.6,
    lat: 32.9258,
    lng: 72.4321,
    open_hours: "Daily, 8:30 AM–7:30 PM",
  },
  {
    name: "Lawa Green House",
    area: "Lawa",
    address: "Talagang Road, Lawa",
    phone: "+92 333 0001003",
    rating: 4.7,
    lat: 33.1372,
    lng: 72.3584,
    open_hours: "Mon–Sun, 9:00 AM–7:00 PM",
  },
  {
    name: "Chakwal Garden Centre",
    area: "Chakwal",
    address: "Talagang Road, Chakwal",
    phone: "+92 301 0001004",
    rating: 4.9,
    lat: 32.9333,
    lng: 72.855,
    open_hours: "Tue–Sun, 10:00 AM–8:30 PM",
  },
];

const plants = [
  {
    nursery_name: "Talagang Garden Nursery",
    name: "Monstera Deliciosa",
    botanical_name: "Monstera deliciosa",
    type: "Indoor",
    color: "Green",
    price: 1850,
    sunlight: "Bright, indirect light",
    water: "Water when the top 2–3 cm of soil is dry",
    care_tips: "Wipe leaves monthly and give it a moss pole as it grows.",
    description:
      "A statement tropical plant with glossy, naturally split leaves. It adds a lush, sculptural feel to bright living rooms and offices.",
  },
  {
    nursery_name: "Talagang Garden Nursery",
    name: "Peace Lily",
    botanical_name: "Spathiphyllum wallisii",
    type: "Flowering",
    color: "White",
    price: 1250,
    sunlight: "Medium to bright, indirect light",
    water: "Keep soil lightly moist; avoid standing water",
    care_tips: "A gentle droop is its cue for a drink. Keep away from harsh afternoon sun.",
    description:
      "An easy-care indoor favorite with deep green foliage and elegant white spathes that brighten up a quiet corner.",
  },
  {
    nursery_name: "Roots & Shoots Talagang",
    name: "Bougainvillea",
    botanical_name: "Bougainvillea glabra",
    type: "Outdoor",
    color: "Pink",
    price: 950,
    sunlight: "At least 6 hours of direct sunlight",
    water: "Water deeply, then let the top layer dry",
    care_tips: "Prune after flowering and use a well-draining potting mix.",
    description:
      "A cheerful sun-loving climber with vivid pink bracts, perfect for a sunny balcony, boundary wall, or garden trellis.",
  },
  {
    nursery_name: "Roots & Shoots Talagang",
    name: "Jade Plant",
    botanical_name: "Crassula ovata",
    type: "Succulent",
    color: "Green",
    price: 700,
    sunlight: "Bright light with a few hours of gentle sun",
    water: "Water only after the soil has dried completely",
    care_tips: "Choose a pot with drainage holes and rotate for even growth.",
    description:
      "A compact, long-lived succulent with plump oval leaves. Its tidy shape makes it a lovely desk or windowsill companion.",
  },
  {
    nursery_name: "Roots & Shoots Talagang",
    name: "Desert Rose",
    botanical_name: "Adenium obesum",
    type: "Flowering",
    color: "Red",
    price: 2200,
    sunlight: "Full sun to bright, direct light",
    water: "Water sparingly and allow soil to dry between drinks",
    care_tips: "Protect from cold weather and use a gritty, fast-draining mix.",
    description:
      "A striking flowering succulent with a sculptural trunk and rich red blooms, well suited to sunny patios.",
  },
  {
    nursery_name: "Lawa Green House",
    name: "Snake Plant",
    botanical_name: "Dracaena trifasciata",
    type: "Indoor",
    color: "Green",
    price: 1450,
    sunlight: "Low to bright indirect light",
    water: "Water every 2–3 weeks, less during cool months",
    care_tips: "Avoid overwatering and keep the leaves dust-free.",
    description:
      "An architectural, beginner-friendly plant with upright patterned leaves that thrives in a range of indoor spaces.",
  },
  {
    nursery_name: "Lawa Green House",
    name: "Yellow Marigold",
    botanical_name: "Tagetes erecta",
    type: "Flowering",
    color: "Yellow",
    price: 350,
    sunlight: "Full sun for the best blooms",
    water: "Water at the base when the top soil feels dry",
    care_tips: "Remove spent blooms regularly to encourage fresh flowers.",
    description:
      "A cheerful, easy-growing annual that brings bright golden color to borders, pots, and sunny window boxes.",
  },
  {
    nursery_name: "Chakwal Garden Centre",
    name: "Lavender",
    botanical_name: "Lavandula angustifolia",
    type: "Outdoor",
    color: "Purple",
    price: 1600,
    sunlight: "Full sun, ideally 6–8 hours a day",
    water: "Water moderately; let soil dry between watering",
    care_tips: "Give it excellent drainage and trim lightly after flowering.",
    description:
      "Fragrant purple flower spikes and silvery foliage make this a soothing choice for a sunny patio or garden bed.",
  },
  {
    nursery_name: "Chakwal Garden Centre",
    name: "Echeveria Elegans",
    botanical_name: "Echeveria elegans",
    type: "Succulent",
    color: "Pink",
    price: 550,
    sunlight: "Bright light and a little gentle morning sun",
    water: "Water the soil, not the rosette, when fully dry",
    care_tips: "Handle gently and remove dry lower leaves as they appear.",
    description:
      "A neat pastel rosette succulent with a soft pink edge. It looks lovely in small pots and mixed arrangements.",
  },
  {
    nursery_name: "Talagang Garden Nursery",
    name: "Fiddle Leaf Fig",
    botanical_name: "Ficus lyrata",
    type: "Indoor",
    color: "Green",
    price: 4800,
    sunlight: "Bright, filtered light near a window",
    water: "Water when the top 5 cm of soil is dry",
    care_tips: "Keep it in one bright spot and turn the pot a little each week.",
    description:
      "A dramatic indoor tree with oversized violin-shaped leaves that makes an elegant focal point in a bright room.",
  },
];

function seedDatabase(db) {
  const findNursery = db.prepare("SELECT id FROM nurseries WHERE name = ?");
  const insertNursery = db.prepare(`
    INSERT INTO nurseries (name, area, address, phone, rating, lat, lng, open_hours)
    VALUES (@name, @area, @address, @phone, @rating, @lat, @lng, @open_hours)
  `);
  const findPlant = db.prepare("SELECT id FROM plants WHERE nursery_id = ? AND name = ?");
  const insertPlant = db.prepare(`
    INSERT INTO plants (
      nursery_id, name, botanical_name, type, color, price, sunlight, water,
      care_tips, description, in_stock
    ) VALUES (
      @nursery_id, @name, @botanical_name, @type, @color, @price, @sunlight, @water,
      @care_tips, @description, 1
    )
  `);

  db.transaction(() => {
    const nurseryIds = new Map();
    nurseries.forEach((nursery) => {
      const existing = findNursery.get(nursery.name);
      const result = existing ? null : insertNursery.run(nursery);
      nurseryIds.set(nursery.name, existing ? existing.id : result.lastInsertRowid);
    });

    plants.forEach((plant) => {
      const nurseryId = nurseryIds.get(plant.nursery_name);
      if (!nurseryId || findPlant.get(nurseryId, plant.name)) return;
      insertPlant.run({ ...plant, nursery_id: nurseryId });
    });
  })();
}

export function getDatabase() {
  if (database) return database;

  fs.mkdirSync(path.dirname(databasePath), { recursive: true });
  database = new Database(databasePath);
  database.pragma("journal_mode = WAL");
  database.pragma("foreign_keys = ON");
  database.exec(`
    CREATE TABLE IF NOT EXISTS nurseries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      area TEXT NOT NULL,
      address TEXT NOT NULL,
      phone TEXT NOT NULL,
      rating REAL NOT NULL DEFAULT 0,
      lat REAL NOT NULL,
      lng REAL NOT NULL,
      open_hours TEXT NOT NULL
    );

    CREATE TABLE IF NOT EXISTS plants (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nursery_id INTEGER NOT NULL REFERENCES nurseries(id) ON DELETE CASCADE,
      name TEXT NOT NULL,
      botanical_name TEXT NOT NULL DEFAULT '',
      type TEXT NOT NULL CHECK (type IN ('Indoor', 'Outdoor', 'Flowering', 'Succulent')),
      color TEXT NOT NULL CHECK (color IN ('Green', 'Red', 'Pink', 'Yellow', 'White', 'Purple')),
      price INTEGER NOT NULL CHECK (price >= 0),
      sunlight TEXT NOT NULL DEFAULT '',
      water TEXT NOT NULL DEFAULT '',
      care_tips TEXT NOT NULL DEFAULT '',
      description TEXT NOT NULL DEFAULT '',
      in_stock INTEGER NOT NULL DEFAULT 1 CHECK (in_stock IN (0, 1))
    );
  `);
  seedDatabase(database);
  return database;
}
