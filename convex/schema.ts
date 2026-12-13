import { v } from "convex/values";
import { defineSchema, defineTable } from "convex/server";

export default defineSchema({
  users: defineTable({
    plan: v.optional(
      v.union(v.literal("free"), v.literal("pro"), v.literal("max")),
    ),
    planSince: v.optional(v.number()),
    trialStartedAt: v.optional(v.number()),
    trialEndsAt: v.optional(v.number()),
  }),

  customers: defineTable({
    userId: v.id("users"),
    name: v.string(),
    email: v.string(),
    company: v.string(),
    rateType: v.union(v.literal("hourly"), v.literal("fixed")),
    rate: v.number(),
    notes: v.optional(v.string()),
  }).index("by_user", ["userId"]),

  workItems: defineTable({
    userId: v.id("users"),
    customerId: v.id("customers"),
    date: v.string(),
    description: v.string(),
    hours: v.optional(v.number()),
    amount: v.number(),
    invoiceId: v.optional(v.id("invoices")),
  })
    .index("by_user", ["userId"])
    .index("by_customer", ["customerId"])
    .index("by_invoice", ["invoiceId"]),

  invoices: defineTable({
    userId: v.id("users"),
    customerId: v.id("customers"),
    number: v.string(),
    issueDate: v.string(),
    dueDate: v.string(),
    status: v.union(v.literal("draft"), v.literal("pending"), v.literal("paid")),
    items: v.array(
      v.object({
        date: v.string(),
        description: v.string(),
        hours: v.optional(v.number()),
        amount: v.number(),
      }),
    ),
    total: v.number(),
    sentAt: v.optional(v.number()),
    paidAt: v.optional(v.number()),
  })
    .index("by_user", ["userId"])
    .index("by_customer", ["customerId"])
    .index("by_number", ["number"]),

  counters: defineTable({
    userId: v.id("users"),
    seq: v.number(),
  }).index("by_user", ["userId"]),
});
