import { mutation, query } from "./_generated/server";
import { requireUserId } from "./lib";

/**
 * Demo plan status. No card is charged and no card data is ever stored.
 * "pro" only unlocks features inside this app for practice.
 */
export const status = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const user = await ctx.db.get(userId);
    return {
      plan: user?.plan ?? "free",
      since: user?.planSince ?? null,
      demo: true as const,
    };
  },
});

/** Demo "payment": turns Pro on immediately. */
export const startDemoPro = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    await ctx.db.patch(userId, { plan: "pro", planSince: Date.now() });
    return { plan: "pro" as const, demo: true as const };
  },
});

/** Demo "cancellation": returns the account to Free. */
export const cancelDemo = mutation({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    await ctx.db.patch(userId, { plan: "free", planSince: undefined });
    return { plan: "free" as const, demo: true as const };
  },
});
