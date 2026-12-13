import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUserId } from "./lib";
import { TRIAL_DAYS, resolvePlan, trialDaysLeft } from "./plans";

/**
 * Demo plans only. No card is charged and no card data is stored.
 * Plans unlock features inside this app for practice.
 */
export const status = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await ctx.db.get(userId);
    return {
      plan: user?.plan ?? "free",
      effectivePlan: resolvePlan(user),
      trialEndsAt: user?.trialEndsAt ?? null,
      trialDaysLeft: trialDaysLeft(user?.trialEndsAt),
      trialUsed: user?.trialStartedAt !== undefined,
      since: user?.planSince ?? null,
      demo: true as const,
    };
  },
});

/** Demo "payment": turns the chosen plan on immediately. */
export const startDemoPlan = mutation({
  args: { plan: v.union(v.literal("pro"), v.literal("max")) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    await ctx.db.patch(userId, {
      plan: args.plan,
      planSince: Date.now(),
    });
    return { plan: args.plan, demo: true as const };
  },
});

/** Starts the one-time 30-day Pro trial. */
export const startTrial = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await ctx.db.get(userId);
    if (!user) throw new Error("계정을 찾을 수 없습니다.");
    if (user.trialStartedAt !== undefined) {
      throw new Error("무료 체험은 한 번만 사용할 수 있습니다.");
    }
    if ((user.plan ?? "free") !== "free") {
      throw new Error("이미 유료 플랜을 사용 중입니다.");
    }
    const now = Date.now();
    const trialEndsAt = now + TRIAL_DAYS * 24 * 60 * 60 * 1000;
    await ctx.db.patch(userId, {
      trialStartedAt: now,
      trialEndsAt,
      plan: "free",
    });
    return { trialEndsAt, days: TRIAL_DAYS };
  },
});

/** Demo "cancellation": returns the account to Free. */
export const cancelDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    await ctx.db.patch(userId, {
      plan: "free",
      planSince: undefined,
      trialEndsAt: undefined,
    });
    return { plan: "free" as const, demo: true as const };
  },
});
