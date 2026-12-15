import { desc, eq } from "drizzle-orm";
import { db } from "./db";
import { cafes, redemptionCodes, redemptions, subscriptions, users } from "./db/schema";
import { cupsRemainingToday, daysLeft, istDateString, isPassActive, sumPayoutPaise } from "./pass-rules";

export function getUserById(id: string) {
  return db.select().from(users).where(eq(users.id, id)).get() ?? null;
}

export function getUserByEmail(email: string) {
  return db.select().from(users).where(eq(users.email, email)).get() ?? null;
}

export function listCafes(city?: string) {
  const rows = db.select().from(cafes).all();
  return rows
    .filter((cafe) => (city ? cafe.city === city : true))
    .sort((a, b) => a.city.localeCompare(b.city) || a.name.localeCompare(b.name));
}

export function listCities() {
  return [...new Set(db.select({ city: cafes.city }).from(cafes).all().map((row) => row.city))].sort();
}

export function getCafe(id: string) {
  return db.select().from(cafes).where(eq(cafes.id, id)).get() ?? null;
}

export function getLatestSubscription(userId: string) {
  const rows = db
    .select()
    .from(subscriptions)
    .where(eq(subscriptions.userId, userId))
    .all();
  rows.sort((a, b) => b.startsAt - a.startsAt);
  return rows[0] ?? null;
}

export function getPassSummary(userId: string, now = new Date()) {
  const subscription = getLatestSubscription(userId);
  const active = subscription
    ? isPassActive(new Date(subscription.endsAt), now, subscription.status)
    : false;
  const cups = subscription
    ? db
        .select()
        .from(redemptions)
        .where(eq(redemptions.subscriptionId, subscription.id))
        .all()
    : [];
  const redeemedToday = cups.some((cup) => cup.istDate === istDateString(now));
  const cupsUsed = cups.reduce((total, cup) => total + cup.cupTenths, 0) / 10;
  return {
    subscription,
    active,
    daysLeft: subscription && active ? daysLeft(new Date(subscription.endsAt), now) : 0,
    cupsUsed,
    redeemedToday,
    cupsRemainingToday: cupsRemainingToday({ active, cupsUsed, redeemedToday }),
  };
}

export function listActivity(userId: string) {
  return db
    .select({
      id: redemptions.id,
      istDate: redemptions.istDate,
      createdAt: redemptions.createdAt,
      cupTenths: redemptions.cupTenths,
      cafeName: cafes.name,
    })
    .from(redemptions)
    .innerJoin(cafes, eq(redemptions.cafeId, cafes.id))
    .where(eq(redemptions.userId, userId))
    .orderBy(desc(redemptions.createdAt))
    .all();
}

export function getCodeForUser(id: string, userId: string) {
  const code = db.select().from(redemptionCodes).where(eq(redemptionCodes.id, id)).get();
  if (!code || code.userId !== userId) return null;
  return code;
}

export function codeClock(code: {
  consumedAt: number | null;
  cancelledAt: number | null;
  expiresAt: number;
}) {
  const now = Date.now();
  return {
    usable: !code.consumedAt && !code.cancelledAt && code.expiresAt > now,
    remainingMs: Math.max(0, code.expiresAt - now),
  };
}

export function getCafeMetrics(cafeId: string, now = new Date()) {
  const today = istDateString(now);
  const month = today.slice(0, 7);
  const rows = db.select().from(redemptions).where(eq(redemptions.cafeId, cafeId)).all();
  const monthRows = rows.filter((row) => row.istDate.startsWith(month));
  return {
    todayCups: rows.filter((row) => row.istDate === today).length,
    monthToDateCups: monthRows.length,
    amountOwedPaise: sumPayoutPaise(monthRows.map((row) => row.payoutPaise)),
  };
}
