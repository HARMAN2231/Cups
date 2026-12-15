import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const cafes = sqliteTable("cafes", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  shortAddress: text("short_address").notNull(),
  city: text("city").notNull(),
  address: text("address").notNull(),
  description: text("description").notNull(),
  openingHours: text("opening_hours").notNull(),
  coverImage: text("cover_image").notNull(),
  payoutPaise: integer("payout_paise").notNull(),
  cupTenths: integer("cup_tenths").notNull().default(10),
});

export const users = sqliteTable("users", {
  id: text("id").primaryKey(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  phone: text("phone"),
  role: text("role").$type<"customer" | "cafe">().notNull(),
  cafeId: text("cafe_id"),
});

export const subscriptions = sqliteTable("subscriptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  pricePaise: integer("price_paise").notNull(),
  startsAt: integer("starts_at").notNull(),
  endsAt: integer("ends_at").notNull(),
  status: text("status").$type<"active" | "expired">().notNull(),
});

export const redemptionCodes = sqliteTable("redemption_codes", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  cafeId: text("cafe_id").notNull(),
  subscriptionId: text("subscription_id").notNull(),
  code: text("code").notNull(),
  expiresAt: integer("expires_at").notNull(),
  consumedAt: integer("consumed_at"),
  cancelledAt: integer("cancelled_at"),
  createdAt: integer("created_at").notNull(),
});

export const redemptions = sqliteTable("redemptions", {
  id: text("id").primaryKey(),
  userId: text("user_id").notNull(),
  cafeId: text("cafe_id").notNull(),
  subscriptionId: text("subscription_id").notNull(),
  codeId: text("code_id").notNull(),
  istDate: text("ist_date").notNull(),
  payoutPaise: integer("payout_paise").notNull(),
  cupTenths: integer("cup_tenths").notNull().default(10),
  createdAt: integer("created_at").notNull(),
});
