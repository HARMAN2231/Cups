export const PASS_PRICE_PAISE = 299_900;
export const DAILY_HABIT_RUPEES = 280;
export const PASS_DURATION_MS = 30 * 24 * 60 * 60 * 1000;
export const MAX_CUPS_PER_PASS = 30;
export const CODE_TTL_MS = 5 * 60 * 1000;
export const DEFAULT_PAYOUT_PAISE = 9_000;

export type RedeemBlock = "inactive" | "daily_cap" | "pass_cap";

export type CodeFailure =
  | "not_found"
  | "cancelled"
  | "consumed"
  | "expired"
  | "wrong_cafe"
  | "inactive"
  | "daily_cap"
  | "pass_cap";

export type CodeRecord = {
  expiresAt: number;
  consumedAt: number | null;
  cancelledAt: number | null;
  cafeId: string;
};

export function istDateString(date: Date) {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);
}

export function isPassActive(endsAt: Date, now: Date, status: string) {
  return status === "active" && now.getTime() < endsAt.getTime();
}

export function daysLeft(endsAt: Date, now: Date) {
  const remaining = endsAt.getTime() - now.getTime();
  if (remaining <= 0) return 0;
  return Math.ceil(remaining / (24 * 60 * 60 * 1000));
}

export function formatCups(cups: number) {
  return Number.isInteger(cups) ? String(cups) : cups.toFixed(1);
}

export function redeemBlock(input: {
  active: boolean;
  cupsUsed: number;
  redeemedToday: boolean;
  visitCups?: number;
}): RedeemBlock | null {
  const visitCups = input.visitCups ?? 1;
  if (!input.active) return "inactive";
  if (input.redeemedToday) return "daily_cap";
  if (input.cupsUsed + visitCups > MAX_CUPS_PER_PASS) return "pass_cap";
  return null;
}

export function cupsRemainingToday(input: {
  active: boolean;
  cupsUsed: number;
  redeemedToday: boolean;
}) {
  return redeemBlock(input) === null ? 1 : 0;
}

export function codeFailure(input: {
  code: CodeRecord | null;
  now: number;
  staffCafeId: string;
  passActive: boolean;
  cupsUsed: number;
  redeemedToday: boolean;
  visitCups?: number;
}): CodeFailure | null {
  if (!input.code) return "not_found";
  if (input.code.cancelledAt) return "cancelled";
  if (input.code.consumedAt) return "consumed";
  if (input.now >= input.code.expiresAt) return "expired";
  if (input.code.cafeId !== input.staffCafeId) return "wrong_cafe";
  if (!input.passActive) return "inactive";
  if (input.redeemedToday) return "daily_cap";
  if (input.cupsUsed + (input.visitCups ?? 1) > MAX_CUPS_PER_PASS) return "pass_cap";
  return null;
}

export function sumPayoutPaise(payouts: number[]) {
  return payouts.reduce((total, amount) => total + amount, 0);
}
