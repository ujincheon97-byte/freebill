import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { requireUserId } from "./lib";

function computeAmount(
  rateType: "hourly" | "fixed",
  rate: number,
  hours: number | undefined,
  amount: number | undefined,
) {
  if (rateType === "hourly") {
    const total = (hours ?? 0) * rate;
    return Math.round(total);
  }
  return Math.round(amount ?? 0);
}

export const listByCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.customerId);
    if (customer === null || customer.userId !== userId) {
      return [];
    }
    const items = await ctx.db
      .query("workItems")
      .withIndex("by_customer", (q) => q.eq("customerId", args.customerId))
      .collect();
    return items.sort((a, b) => (a.date < b.date ? 1 : -1));
  },
});

export const unbilled = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.customerId);
    if (customer === null || customer.userId !== userId) {
      return [];
    }
    const items = await ctx.db
      .query("workItems")
      .withIndex("by_customer", (q) => q.eq("customerId", args.customerId))
      .collect();
    return items
      .filter((item) => item.invoiceId === undefined)
      .sort((a, b) => (a.date < b.date ? 1 : -1));
  },
});

export const add = mutation({
  args: {
    customerId: v.id("customers"),
    date: v.string(),
    description: v.string(),
    hours: v.optional(v.number()),
    amount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.customerId);
    if (customer === null || customer.userId !== userId) {
      throw new Error("고객을 찾을 수 없습니다.");
    }
    const description = args.description.trim();
    if (!description) {
      throw new Error("작업 설명을 입력하세요.");
    }
    if (customer.rateType === "hourly" && (args.hours ?? 0) <= 0) {
      throw new Error("시간을 0보다 크게 입력하세요.");
    }
    if (customer.rateType === "fixed" && (args.amount ?? 0) < 0) {
      throw new Error("금액은 0 이상이어야 합니다.");
    }
    return await ctx.db.insert("workItems", {
      userId,
      customerId: args.customerId,
      date: args.date,
      description,
      hours: customer.rateType === "hourly" ? args.hours : undefined,
      amount: computeAmount(customer.rateType, customer.rate, args.hours, args.amount),
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("workItems"),
    date: v.string(),
    description: v.string(),
    hours: v.optional(v.number()),
    amount: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const item = await ctx.db.get(args.id);
    if (item === null || item.userId !== userId) {
      throw new Error("작업 항목을 찾을 수 없습니다.");
    }
    if (item.invoiceId !== undefined) {
      throw new Error("청구서에 포함된 작업 항목은 수정할 수 없습니다.");
    }
    const customer = await ctx.db.get(item.customerId);
    if (customer === null) {
      throw new Error("고객을 찾을 수 없습니다.");
    }
    const description = args.description.trim();
    if (!description) {
      throw new Error("작업 설명을 입력하세요.");
    }
    await ctx.db.patch(args.id, {
      date: args.date,
      description,
      hours: customer.rateType === "hourly" ? args.hours : undefined,
      amount: computeAmount(customer.rateType, customer.rate, args.hours, args.amount),
    });
  },
});

export const remove = mutation({
  args: { id: v.id("workItems") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const item = await ctx.db.get(args.id);
    if (item === null || item.userId !== userId) {
      throw new Error("작업 항목을 찾을 수 없습니다.");
    }
    if (item.invoiceId !== undefined) {
      throw new Error("청구서에 포함된 작업 항목은 삭제할 수 없습니다.");
    }
    await ctx.db.delete(args.id);
  },
});
