import fs from "fs";
import path from "path";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema";

const dataDir = path.join(process.cwd(), "data");
const dbPath = path.join(dataDir, "cafe-pass.db");

const schemaSql = `
  CREATE TABLE IF NOT EXISTS cafes (
    id TEXT PRIMARY KEY,
    name TEXT NOT NULL,
    short_address TEXT NOT NULL,
    city TEXT NOT NULL,
    address TEXT NOT NULL,
    description TEXT NOT NULL,
    opening_hours TEXT NOT NULL,
    cover_image TEXT NOT NULL,
    payout_paise INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE,
    password_hash TEXT NOT NULL,
    name TEXT NOT NULL,
    phone TEXT,
    role TEXT NOT NULL CHECK (role IN ('customer', 'cafe')),
    cafe_id TEXT REFERENCES cafes(id)
  );
  CREATE TABLE IF NOT EXISTS subscriptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    price_paise INTEGER NOT NULL,
    starts_at INTEGER NOT NULL,
    ends_at INTEGER NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('active', 'expired'))
  );
  CREATE TABLE IF NOT EXISTS redemption_codes (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    cafe_id TEXT NOT NULL REFERENCES cafes(id),
    subscription_id TEXT NOT NULL REFERENCES subscriptions(id),
    code TEXT NOT NULL,
    expires_at INTEGER NOT NULL,
    consumed_at INTEGER,
    cancelled_at INTEGER,
    created_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS redemptions (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id),
    cafe_id TEXT NOT NULL REFERENCES cafes(id),
    subscription_id TEXT NOT NULL REFERENCES subscriptions(id),
    code_id TEXT NOT NULL REFERENCES redemption_codes(id),
    ist_date TEXT NOT NULL,
    payout_paise INTEGER NOT NULL,
    created_at INTEGER NOT NULL,
    UNIQUE (user_id, subscription_id, ist_date)
  );
  CREATE INDEX IF NOT EXISTS redemption_codes_code_idx ON redemption_codes(code);
`;

function createSqlite() {
  fs.mkdirSync(dataDir, { recursive: true });
  const sqlite = new Database(dbPath);
  sqlite.pragma("journal_mode = WAL");
  sqlite.pragma("foreign_keys = ON");
  sqlite.pragma("busy_timeout = 5000");
  sqlite.exec(schemaSql);
  const column = (table: string, name: string) =>
    (sqlite.prepare(`PRAGMA table_info(${table})`).all() as { name: string }[]).some(
      (row) => row.name === name,
    );
  if (!column("cafes", "cup_tenths")) {
    sqlite.exec("ALTER TABLE cafes ADD COLUMN cup_tenths INTEGER NOT NULL DEFAULT 10");
  }
  if (!column("redemptions", "cup_tenths")) {
    sqlite.exec("ALTER TABLE redemptions ADD COLUMN cup_tenths INTEGER NOT NULL DEFAULT 10");
  }
  return sqlite;
}

const globalForDb = globalThis as unknown as { sqlite?: Database.Database };
const sqlite = globalForDb.sqlite ?? createSqlite();
globalForDb.sqlite = sqlite;

export const db = drizzle(sqlite, { schema });
