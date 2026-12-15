import type { CodeFailure } from "./pass-rules";

export type DeskResult = {
  tone: "success" | "warning" | "danger";
  title: string;
  body: string;
};

const results = {
  success: {
    tone: "success",
    title: "Redemption Confirmed",
    body: "This cup has been added to today's total.",
  },
  not_found: {
    tone: "danger",
    title: "Code Not Valid",
    body: "Check the code and try again.",
  },
  cancelled: {
    tone: "warning",
    title: "Code Replaced",
    body: "Ask the customer for the latest code on their phone.",
  },
  consumed: {
    tone: "warning",
    title: "Code Already Used",
    body: "This code has already been redeemed.",
  },
  expired: {
    tone: "warning",
    title: "Code Expired",
    body: "Ask the customer to generate a new code.",
  },
  wrong_cafe: {
    tone: "danger",
    title: "Code for Another Cafe",
    body: "This code was generated for a different cafe.",
  },
  inactive: {
    tone: "danger",
    title: "Pass Not Active",
    body: "This pass is not active.",
  },
  daily_cap: {
    tone: "warning",
    title: "Already Redeemed Today",
    body: "This pass can be used once per day.",
  },
  pass_cap: {
    tone: "warning",
    title: "Cup Limit Reached",
    body: "This pass has already been used for 30 cups.",
  },
} satisfies Record<CodeFailure | "success", DeskResult>;

export function deskResult(key: CodeFailure | "success"): DeskResult {
  return results[key];
}
