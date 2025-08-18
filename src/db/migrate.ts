import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle } from "drizzle-orm/mysql2";
import { migrate } from "drizzle-orm/mysql2/migrator";
import * as schema from "./schema";

async function main() {
  const pool = await mysql.createPool({ uri: process.env.DATABASE_URL! });
  const db = drizzle(pool, { schema, mode: "default" });
  await migrate(db, { migrationsFolder: "./drizzle" });
  await pool.end();
  console.log("✅ Migrations complete");
}

main().catch((e) => {
  console.error("❌ Migration failed", e);
  process.exit(1);
});
