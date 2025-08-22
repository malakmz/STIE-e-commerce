// src/db/seed.ts
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { randomUUID } from "crypto";
import * as schema from "./schema";

const {
  categories,
  products,
  reviews,
  orderRequests,
  followUpRequests,
  admins,
  services,
  partners,
} = schema;

function uid() {
  return randomUUID();
}

// util: string YYYY-MM-DD pour les colonnes DATE
function ymd(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}-${mm}-${dd}`;
}

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = await mysql.createPool({ uri: process.env.DATABASE_URL });
  const db = drizzle(pool, { schema, mode: "default" });

  console.log("⏳ Seeding…");

  // Reset (optionnel)
  await pool.query("SET FOREIGN_KEY_CHECKS=0");
  await db.delete(followUpRequests);
  await db.delete(reviews);
  await db.delete(orderRequests);
  await db.delete(products);
  await db.delete(categories);
  await db.delete(admins);
  await db.delete(services);
  await db.delete(partners);
  await pool.query("SET FOREIGN_KEY_CHECKS=1");

  // --- Categories ---
  const catElectronicsId = uid();
  const catClothingId = uid();
  const catHomeId = uid();

  await db.insert(categories).values([
    {
      categoryId: catElectronicsId,
      categoryName: "Electronics",
      categoryImage: [],
    },
    { categoryId: catClothingId, categoryName: "Clothing", categoryImage: [] },
    {
      categoryId: catHomeId,
      categoryName: "Home & Kitchen",
      categoryImage: [],
    },
  ]);

  // --- Products ---
  const prodPhoneId = uid();
  const prodShoesId = uid();
  const prodMixerId = uid();

  await db.insert(products).values([
    {
      productId: prodPhoneId,
      name: "Smartphone X",
      description: "A sleek phone with a great camera.",
      image: [],
      categoryId: catElectronicsId,
    },
    {
      productId: prodShoesId,
      name: "Running Shoes",
      description: "Lightweight and comfy.",
      image: [],
      categoryId: catClothingId,
    },
    {
      productId: prodMixerId,
      name: "Kitchen Mixer",
      description: "Powerful stand mixer.",
      image: [],
      categoryId: catHomeId,
    },
  ]);

  // --- Reviews ---
  await db.insert(reviews).values([
    {
      reviewId: uid(),
      nbStars: 5,
      comment: "Fantastic phone!",
      image: [],
      productId: prodPhoneId,
    },
    {
      reviewId: uid(),
      nbStars: 4,
      comment: "Solid for the price.",
      image: [],
      productId: prodMixerId,
    },
  ]);

  // --- Admins ---
  await db.insert(admins).values([
    {
      adminId: uid(),
      username: "admin",
      email: "admin@example.com",
      password: "hashed-password-here",
      profileImg: [],
    },
  ]);

  // --- Services ---
  await db.insert(services).values([
    {
      serviceId: uid(),
      name: "Express Delivery",
      description: "Get your order in 24h",
      image: [],
    },
  ]);

  // --- Order Requests (orderDate est un DATE) ---
  const order1Id = uid();
  const order2Id = uid();

  await db.insert(orderRequests).values({
    orderRequestId: order1Id, // Use the correct column name as defined in your schema
    clientName: "Alice",
    clientEmail: "alice@example.com",
    clientPhone: "53968665",
    message: "Please confirm availability.",
    status: "pending",
    orderDate: new Date(), // Use a Date object for DATE columns
    productId: prodPhoneId,
  });

  await db.insert(orderRequests).values({
    orderRequestId: order2Id, // Use the correct column name as defined in your schema
    clientName: "Bob",
    clientEmail: "bob@example.com",
    clientPhone: "53968666",
    message: "Gift wrap if possible.",
    status: "approved",
    orderDate: new Date(),
    productId: prodShoesId,
  });

  // --- Follow-up Requests (FK vers order_request_id est optionnelle) ---
  await db.insert(followUpRequests).values([
    // lié à une commande existante
    {
      followUpRequestId: uid(),
      clientName: "Alice",
      clientPhone: "53968667",
      clientEmail: "alice@example.com",
      message: "Any ETA for shipping?",
      contactType: "existing-order", // ✅ nouvelle enum
      orderRequestId: order1Id, // ✅ présent
    },
    // un deuxième suivi lié
    {
      followUpRequestId: uid(),
      clientName: "Alice",
      clientPhone: "53968668",
      clientEmail: "alice@example.com",
      message: "Please update tracking.",
      contactType: "existing-order",
      orderRequestId: order1Id,
    },
    // contact général (pas de commande)
    {
      followUpRequestId: uid(),
      clientName: "Charlie",
      clientPhone: "53968669",
      clientEmail: "charlie@example.com",
      message: "Do you ship internationally?",
      contactType: "general-contact", // ✅ pas de commande
      orderRequestId: null, // ✅ FK nullable
    },
  ]);

  await db.insert(partners).values([
  {
    partnerId: uid(),
    name: "Acme Packaging",
    logo: "/images/partners/acme.svg",     // follows your admins.profileImg pattern
    website: "https://acme.example.com",
  },
  {
    partnerId: uid(),
    name: "BoxMania",
    logo: "/images/partners/boxmania.png",
    website: "https://boxmania.example.com",
  },
  {
    partnerId: uid(),
    name: "Hachicha",
    logo: "/images/partners/boxmania.png",
    website: "https://boxmania.example.com",
  },
  {
    partnerId: uid(),
    name: "Boiron",
    logo: "/images/partners/boxmania.png",
    website: "https://boxmania.example.com",
  },
  {
    partnerId: uid(),
    name: "Mania",
    logo: "/images/partners/boxmania.png",
    website: "https://boxmania.example.com",
  },
]);


  await pool.end();
  console.log("✅ Seed complete");
}

main().catch((err) => {
  console.error("❌ Seed failed");
  console.error(err);
  process.exit(1);
});
