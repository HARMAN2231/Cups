export const PASS_PRICE_PAISE = 399_900;
export const YEARLY_PASS_PAISE = 5_999_900;
export const YEARLY_CUPS = 360;
export const DAILY_HABIT_RUPEES = 280;
export const MAX_CUPS_PER_PASS = 30;
export const PAY_AT_CAFE_TOTAL = DAILY_HABIT_RUPEES * MAX_CUPS_PER_PASS;

export type RedeemBlock = "inactive" | "daily_cap" | "pass_cap";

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
