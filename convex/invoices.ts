import { v } from "convex/values";
import { mutation, query } from "./_generated/server";
import { addDays, effectiveStatus, requireUserId, today } from "./lib";

export const list = query({
  args: { status: v.optional(v.union(v.literal("all"), v.literal("draft"), v.literal("pending"), v.literal("paid"), v.literal("overdue"))) },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoices = await ctx.db
      .query("invoices")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .collect();

    const rows = await Promise.all(
      invoices.map(async (invoice) => {
        const customer = await ctx.db.get(invoice.customerId);
        return {
          ...invoice,
          effectiveStatus: effectiveStatus(invoice.status, invoice.dueDate),
          customerName: customer?.name ?? "삭제된 고객",
          customerCompany: customer?.company ?? "",
          customerEmail: customer?.email ?? "",
        };
      }),
    );

    const filtered =
      args.status && args.status !== "all"
        ? rows.filter((row) => row.effectiveStatus === args.status)
        : rows;

    return filtered.sort((a, b) =>
      a.issueDate < b.issueDate ? 1 : a.issueDate > b.issueDate ? -1 : 0,
    );
  },
});

export const listByCustomer = query({
  args: { customerId: v.id("customers") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.customerId);
    if (customer === null || customer.userId !== userId) {
      return [];
    }
    const invoices = await ctx.db
      .query("invoices")
      .withIndex("by_customer", (q) => q.eq("customerId", args.customerId))
      .collect();
    return invoices
      .map((invoice) => ({
        ...invoice,
        effectiveStatus: effectiveStatus(invoice.status, invoice.dueDate),
      }))
      .sort((a, b) => (a.issueDate < b.issueDate ? 1 : -1));
  },
});

export const get = query({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoice = await ctx.db.get(args.id);
    if (invoice === null || invoice.userId !== userId) {
      return null;
    }
    const customer = await ctx.db.get(invoice.customerId);
    return {
      ...invoice,
      effectiveStatus: effectiveStatus(invoice.status, invoice.dueDate),
      customer: customer
        ? {
            name: customer.name,
            email: customer.email,
            company: customer.company,
          }
        : null,
    };
  },
});

/** Creates a draft invoice from the selected unbilled work items. */
export const createFromWorkItems = mutation({
  args: {
    customerId: v.id("customers"),
    workItemIds: v.array(v.id("workItems")),
    issueDate: v.optional(v.string()),
    dueInDays: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const customer = await ctx.db.get(args.customerId);
    if (customer === null || customer.userId !== userId) {
      throw new Error("고객을 찾을 수 없습니다.");
    }
    if (args.workItemIds.length === 0) {
      throw new Error("청구할 작업 항목을 선택하세요.");
    }

    const items = [];
    let total = 0;
    for (const id of args.workItemIds) {
      const item = await ctx.db.get(id);
      if (item === null || item.userId !== userId) {
        throw new Error("작업 항목을 찾을 수 없습니다.");
      }
      if (item.customerId !== args.customerId) {
        throw new Error("다른 고객의 작업 항목이 포함되어 있습니다.");
      }
      if (item.invoiceId !== undefined) {
        throw new Error("이미 청구된 작업 항목이 포함되어 있습니다.");
      }
      items.push({
        date: item.date,
        description: item.description,
        hours: item.hours,
        amount: item.amount,
      });
      total += item.amount;
    }

    const issueDate = args.issueDate ?? today();
    const dueDate = addDays(issueDate, args.dueInDays ?? 14);

    const counter = await ctx.db
      .query("counters")
      .withIndex("by_user", (q) => q.eq("userId", userId))
      .first();
    const seq = (counter?.seq ?? 0) + 1;
    if (counter === null) {
      await ctx.db.insert("counters", { userId, seq });
    } else {
      await ctx.db.patch(counter._id, { seq });
    }

    const year = issueDate.slice(0, 4);
    const number = `INV-${year}-${String(seq).padStart(4, "0")}`;

    items.sort((a, b) => (a.date < b.date ? -1 : 1));
    const invoiceId = await ctx.db.insert("invoices", {
      userId,
      customerId: args.customerId,
      number,
      issueDate,
      dueDate,
      status: "draft",
      items,
      total,
    });

    for (const id of args.workItemIds) {
      await ctx.db.patch(id, { invoiceId });
    }

    return invoiceId;
  },
});

/** "발송 대기" — the invoice is sent to the customer, not paid yet. */
export const markSent = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoice = await ctx.db.get(args.id);
    if (invoice === null || invoice.userId !== userId) {
      throw new Error("청구서를 찾을 수 없습니다.");
    }
    await ctx.db.patch(args.id, { status: "pending", sentAt: Date.now() });
  },
});

export const markPaid = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoice = await ctx.db.get(args.id);
    if (invoice === null || invoice.userId !== userId) {
      throw new Error("청구서를 찾을 수 없습니다.");
    }
    await ctx.db.patch(args.id, { status: "paid", paidAt: Date.now() });
  },
});

export const markUnpaid = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoice = await ctx.db.get(args.id);
    if (invoice === null || invoice.userId !== userId) {
      throw new Error("청구서를 찾을 수 없습니다.");
    }
    await ctx.db.patch(args.id, { status: "pending", paidAt: undefined });
  },
});

/** Deletes a draft invoice and returns its work items to the unbilled pool. */
export const remove = mutation({
  args: { id: v.id("invoices") },
  handler: async (ctx, args) => {
    const userId = await requireUserId(ctx);
    const invoice = await ctx.db.get(args.id);
    if (invoice === null || invoice.userId !== userId) {
      throw new Error("청구서를 찾을 수 없습니다.");
    }
    const items = await ctx.db
      .query("workItems")
      .withIndex("by_invoice", (q) => q.eq("invoiceId", args.id))
      .collect();
    for (const item of items) {
      await ctx.db.patch(item._id, { invoiceId: undefined });
    }
    await ctx.db.delete(args.id);
  },
});
