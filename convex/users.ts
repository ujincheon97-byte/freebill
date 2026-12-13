import { v } from "convex/values";
import { internalMutation, query } from "./_generated/server";
import { getAuthUserId } from "@convex-dev/auth/server";
import { components } from "./_generated/api";

/**
 * Creates the app's user row for a new username + password account.
 * The username itself lives in the auth component.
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
    return await ctx.db.insert("users", { plan: "free" });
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
      planSince: user?.planSince ?? null,
    };
  },
});
