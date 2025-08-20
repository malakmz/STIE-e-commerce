// src/db/index.ts
import "dotenv/config";
import mysql from "mysql2/promise";
import { drizzle, type MySql2Database } from "drizzle-orm/mysql2";
import * as schema from "./schema";

let _db: MySql2Database<typeof schema> | null = null;

export async function getDb(): Promise<MySql2Database<typeof schema>> {
  if (_db) return _db;

  const pool = await mysql.createPool({ uri: process.env.DATABASE_URL! });
  _db = drizzle(pool, { schema, mode: "default" });
  return _db;
}
