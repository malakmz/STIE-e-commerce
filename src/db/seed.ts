// src/db/seed.ts
import "dotenv/config";
import mysql from "mysql2/promise"; // ✅ default import
import { drizzle } from "drizzle-orm/mysql2"; // ✅ mysql2 driver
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

async function main() {
  if (!process.env.DATABASE_URL) {
    throw new Error("DATABASE_URL is not set");
  }

  const pool = await mysql.createPool({ uri: process.env.DATABASE_URL });

  const db = drizzle(pool, { schema, mode: "default" });

  console.log("⏳ Seeding…");

  // ---- Clean existing data (optional) ----
  // Disable FKs to delete in any order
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

  // ---- Sample data ----
  // Categories
  const catElectronicsId = uid();
  const catClothingId = uid();
  const catHomeId = uid();

  await db.insert(categories).values([
    {
      categoryId: catElectronicsId,
      categoryName: "Electronics",
      categoryImage: [],
    },
    {
      categoryId: catClothingId,
      categoryName: "Clothing",
      categoryImage: [],
    },
    {
      categoryId: catHomeId,
      categoryName: "Home & Kitchen",
      categoryImage: [],
    },
  ]);

  // Products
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

  // Reviews (for products)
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

  // Admins
  await db.insert(admins).values([
    {
      adminId: uid(),
      username: "admin",
      email: "admin@example.com",
      password: "hashed-password-here", // store a hash in real life
      profileImg: [],
    },
  ]);

  // Services
  await db.insert(services).values([
    {
      serviceId: uid(),
      name: "Express Delivery",
      description: "Get your order in 24h",
      image: [],
    },
  ]);

  // Order Requests
  const order1Id = uid();
  const order2Id = uid();

  await db.insert(orderRequests).values([
    {
      orderRequestId: order1Id,
      clientName: "Alice",
      clientEmail: "alice@example.com",
      clientPhone: "53968665",
      message: "Please confirm availability.",
      status: "pending",
      orderDate: new Date() as unknown as any, // drizzle date() expects Date; cast for TS
      productId: prodPhoneId,
    },
    {
      orderRequestId: order2Id,
      clientName: "Bob",
      clientEmail: "bob@example.com",
      clientPhone: "53968666",
      message: "Gift wrap if possible.",
      status: "approved",
      orderDate: new Date() as unknown as any,
      productId: prodShoesId,
    },
  ]);

  // Follow-up Requests (0..many per order)
  await db.insert(followUpRequests).values([
    {
      followUpRequestId: uid(),
      clientName: "Alice",
      clientPhone: "53968667",
      clientEmail: "alice@example.com",
      orderRequestId: order1Id,
    },
    {
      followUpRequestId: uid(),
      clientName: "Alice",
      clientPhone: "53968668",
      clientEmail: "alice@example.com",
      orderRequestId: order1Id,
    },
    {
      followUpRequestId: uid(),
      clientName: "Bob",
      clientPhone: "53968669",
      clientEmail: "bob@example.com",
      orderRequestId: order2Id,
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
