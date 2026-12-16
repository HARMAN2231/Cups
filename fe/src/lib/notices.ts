export const redeemNotices = {
  inactive: {
    title: "Pass not active",
    body: "Your pass is not active yet. Subscribe to start redeeming.",
  },
  daily_cap: {
    title: "Already redeemed today",
    body: "This pass includes one coffee each day. You can redeem again tomorrow.",
  },
  pass_cap: {
    title: "All 30 cups used",
    body: "This pass has already been redeemed 30 times.",
  },
} as const;

export type RedeemNotice = keyof typeof redeemNotices;

export function readNotice(value: string | null | undefined) {
  if (!value || !(value in redeemNotices)) return null;
  return redeemNotices[value as RedeemNotice];
}
