import { describe, expect, it } from "vitest";
import {
  codeFailure,
  cupsRemainingToday,
  daysLeft,
  istDateString,
  MAX_CUPS_PER_PASS,
  redeemBlock,
  sumPayoutPaise,
} from "./pass-rules";

const openCode = {
  expiresAt: 5_000,
  consumedAt: null,
  cancelledAt: null,
  cafeId: "south-yard",
};

describe("daily cap", () => {
  it("blocks a second cup on the same day", () => {
    expect(
      redeemBlock({ active: true, cupsUsed: 1, redeemedToday: true }),
    ).toBe("daily_cap");
    expect(
      cupsRemainingToday({ active: true, cupsUsed: 1, redeemedToday: true }),
    ).toBe(0);
  });

  it("allows the first cup of the day", () => {
    expect(
      redeemBlock({ active: true, cupsUsed: 4, redeemedToday: false }),
    ).toBeNull();
    expect(
      cupsRemainingToday({ active: true, cupsUsed: 4, redeemedToday: false }),
    ).toBe(1);
  });
});

describe("30 cup cap", () => {
  it("blocks the 31st cup", () => {
    expect(
      redeemBlock({
        active: true,
        cupsUsed: MAX_CUPS_PER_PASS,
        redeemedToday: false,
      }),
    ).toBe("pass_cap");
  });

  it("allows cup 30", () => {
    expect(
      redeemBlock({
        active: true,
        cupsUsed: MAX_CUPS_PER_PASS - 1,
        redeemedToday: false,
      }),
    ).toBeNull();
  });

  it("blocks a 2-cup cafe when fewer than 2 cups remain", () => {
    expect(
      redeemBlock({
        active: true,
        cupsUsed: 29,
        redeemedToday: false,
        visitCups: 2,
      }),
    ).toBe("pass_cap");
    expect(
      codeFailure({
        code: openCode,
        now: 1_000,
        staffCafeId: "south-yard",
        passActive: true,
        cupsUsed: 28.5,
        redeemedToday: false,
        visitCups: 1.5,
      }),
    ).toBeNull();
  });
});

describe("expiry", () => {
  it("rejects a code at the expiry timestamp", () => {
    expect(
      codeFailure({
        code: openCode,
        now: openCode.expiresAt,
        staffCafeId: "south-yard",
        passActive: true,
        cupsUsed: 0,
        redeemedToday: false,
      }),
    ).toBe("expired");
  });

  it("uses the Asia/Kolkata calendar day", () => {
    expect(istDateString(new Date("2026-12-12T20:00:00.000Z"))).toBe(
      "2026-12-13",
    );
  });

  it("counts a fresh 30-day window as 30 days left", () => {
    const start = new Date("2026-01-01T00:00:00.000Z");
    const ends = new Date(start.getTime() + 30 * 24 * 60 * 60 * 1000);
    expect(daysLeft(ends, start)).toBe(30);
    expect(daysLeft(ends, ends)).toBe(0);
  });
});

describe("single unspent code", () => {
  it("rejects a code that was replaced", () => {
    expect(
      codeFailure({
        code: { ...openCode, cancelledAt: 2_000 },
        now: 3_000,
        staffCafeId: "south-yard",
        passActive: true,
        cupsUsed: 0,
        redeemedToday: false,
      }),
    ).toBe("cancelled");
  });

  it("rejects a code that was already redeemed", () => {
    expect(
      codeFailure({
        code: { ...openCode, consumedAt: 2_000 },
        now: 3_000,
        staffCafeId: "south-yard",
        passActive: true,
        cupsUsed: 1,
        redeemedToday: true,
      }),
    ).toBe("consumed");
  });
});

describe("cafe association", () => {
  it("rejects a live code presented at another cafe", () => {
    expect(
      codeFailure({
        code: openCode,
        now: 3_000,
        staffCafeId: "salt-window",
        passActive: true,
        cupsUsed: 0,
        redeemedToday: false,
      }),
    ).toBe("wrong_cafe");
  });
});

describe("payout snapshot", () => {
  it("sums the payout saved on each cup", () => {
    expect(sumPayoutPaise([9_000, 9_000, 8_500])).toBe(26_500);
  });
});
