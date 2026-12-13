import type { Doc } from "./_generated/dataModel";

export type Plan = "free" | "pro" | "max";
export const TRIAL_DAYS = 30;

/** Paid plan wins, then an active trial gives Pro. */
export function resolvePlan(
  user?: Pick<Doc<"users">, "plan" | "trialEndsAt"> | null,
): Plan {
  if (user?.plan === "max") return "max";
  if (user?.plan === "pro") return "pro";
  if (user?.trialEndsAt && user.trialEndsAt > Date.now()) return "pro";
  return "free";
}

export function trialDaysLeft(trialEndsAt?: number) {
  if (!trialEndsAt) return 0;
  return Math.max(
    0,
    Math.ceil((trialEndsAt - Date.now()) / (24 * 60 * 60 * 1000)),
  );
}
