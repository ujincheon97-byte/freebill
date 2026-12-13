import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { components } from "./_generated/api";
import { TRIAL_DAYS, resolvePlan, trialDaysLeft } from "./plans";

/**
 * Creates the app's user row for a new username + password account.
 * New accounts start with a 30-day Pro trial.
 */
export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    const now = Date.now();
    return await ctx.db.insert("users", {
      plan: "free",
      trialStartedAt: now,
      trialEndsAt: now + TRIAL_DAYS * 24 * 60 * 60 * 1000,
    });
  },
});

/** The signed-in user, with the username kept by the auth component. */
export const current = query({
  args: {},
  handler: async (ctx) => {
    const userId = await getAuthUserId(ctx);
    if (userId === null) {
      return null;
    }
    const [username, user] = await Promise.all([
      ctx.runQuery(components.authUsername.public.getUsername, { userId }),
      ctx.db.get(userId),
    ]);
    return {
      id: userId,
      username,
      plan: user?.plan ?? "free",
      effectivePlan: resolvePlan(user),
      planSince: user?.planSince ?? null,
      trialEndsAt: user?.trialEndsAt ?? null,
      trialDaysLeft: trialDaysLeft(user?.trialEndsAt),
      trialUsed: user?.trialStartedAt !== undefined,
    };
  },
});
