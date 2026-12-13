import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUserId } from "./lib";
import { resolvePlan } from "./plans";

const rateType = v.union(v.literal("hourly"), v.literal("fixed"));

export const list = query({
  args: { q: v.optional(v.string()) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customers = await ctx.db
      .query("customers")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const term = (args.q ?? "").trim().toLowerCase();
    const filtered = term
      ? customers.filter((c) =>
          [c.name, c.email, c.company].some((field) =>
            field.toLowerCase().includes(term),
          ),
        )
      : customers;

    const withTotals = await Promise.all(
      filtered.map(async (customer) => {
        const items = await ctx.db
          .query("workItems")
          .withIndex("by_customer", (q) => q.eq("customerId", customer._id))
          .collect();
        const unbilledTotal = items
          .filter((item) => item.invoiceId === undefined)
          .reduce((sum, item) => sum + item.amount, 0);
        return { ...customer, unbilledTotal };
      }),
    );

    return withTotals.sort((a, b) => a.name.localeCompare(b.name, "ko"));
  },
});

export const get = query({
  args: { id: v.id("customers") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.id);
    if (customer === null || customer.userId !== userId) {
      return null;
    }
    return customer;
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    email: v.string(),
    company: v.string(),
    rateType,
    rate: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const name = args.name.trim();
    if (!name) {
      throw new Error("고객 이름을 입력하세요.");
    }
    if (args.rate < 0) {
      throw new Error("단가는 0 이상이어야 합니다.");
    }
    const [user, existing] = await Promise.all([
      ctx.db.get(userId),
      ctx.db
        .query("customers")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    ]);
    if (resolvePlan(user) === "free" && existing.length >= 3) {
      throw new Error(
        "무료 플랜은 고객 3명까지입니다. 무료 체험을 시작하거나 Pro로 올리면 제한이 없어집니다.",
      );
    }
    return await ctx.db.insert("customers", {
      userId,
      name,
      email: args.email.trim(),
      company: args.company.trim(),
      rateType: args.rateType,
      rate: args.rate,
      notes: args.notes?.trim() || undefined,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("customers"),
    name: v.string(),
    email: v.string(),
    company: v.string(),
    rateType,
    rate: v.number(),
    notes: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.id);
    if (customer === null || customer.userId !== userId) {
      throw new Error("고객을 찾을 수 없습니다.");
    }
    if (!args.name.trim()) {
      throw new Error("고객 이름을 입력하세요.");
    }
    await ctx.db.patch(args.id, {
      name: args.name.trim(),
      email: args.email.trim(),
      company: args.company.trim(),
      rateType: args.rateType,
      rate: args.rate,
      notes: args.notes?.trim() || undefined,
    });
  },
});

export const remove = mutation({
  args: { id: v.id("customers") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.id);
    if (customer === null || customer.userId !== userId) {
      throw new Error("고객을 찾을 수 없습니다.");
    }
    const workItems = await ctx.db
      .query("workItems")
      .withIndex("by_customer", (q) => q.eq("customerId", args.id))
      .collect();
    for (const item of workItems) {
      await ctx.db.delete(item._id);
    }
    const invoices = await ctx.db
      .query("invoices")
      .withIndex("by_customer", (q) => q.eq("customerId", args.id))
      .collect();
    for (const invoice of invoices) {
      await ctx.db.delete(invoice._id);
    }
    await ctx.db.delete(args.id);
  },
});
