import { internalMutation, internalQuery } from "./_generated/server";

/**
 * Admin-only read-only check of the stored data.
 *
 *   bunx convex run maintenance:dataSummary
 */
export const dataSummary = internalQuery({
  args: {},
  handler: async (ctx) => {
    const customers = await ctx.db.query("customers").collect();
    const workItems = await ctx.db.query("workItems").collect();
    const invoices = await ctx.db.query("invoices").collect();

    return {
      customers: customers.map((customer) => {
        const items = workItems.filter(
          (item) => item.customerId === customer._id,
        );
        const unbilled = items.filter((item) => item.invoiceId === undefined);
        return {
          name: customer.name,
          workItems: items.length,
          unbilledItems: unbilled.length,
          unbilledTotal: unbilled.reduce((sum, item) => sum + item.amount, 0),
        };
      }),
      invoices: invoices.map((invoice) => ({
        number: invoice.number,
        status: invoice.status,
        total: invoice.total,
        dueDate: invoice.dueDate,
      })),
    };
  },
});

/**
 * Admin-only repair: work items that point at a missing invoice go back to
 * the unbilled pool.
 *
 *   bunx convex run maintenance:repairOrphanedWorkItems
 */
export const repairOrphanedWorkItems = internalMutation({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("workItems").collect();
    let repaired = 0;
    for (const item of items) {
      if (item.invoiceId === undefined) continue;
      const invoice = await ctx.db.get(item.invoiceId);
      if (invoice === null) {
        await ctx.db.patch(item._id, { invoiceId: undefined });
        repaired += 1;
      }
    }
    return { repaired };
  },
});

/**
 * Admin-only reset for demo data. Accounts stay, app data is removed.
 * Run from the project root before a public deploy:
 *
 *   bunx convex run maintenance:clearAllAppData
 *
 * It is an internal mutation, so no client can call it.
 */
export const clearAllAppData = internalMutation({
  args: {},
  handler: async (ctx) => {
    let deleted = 0;

    const workItems = await ctx.db.query("workItems").collect();
    for (const item of workItems) {
      await ctx.db.delete(item._id);
      deleted += 1;
    }

    const invoices = await ctx.db.query("invoices").collect();
    for (const invoice of invoices) {
      await ctx.db.delete(invoice._id);
      deleted += 1;
    }

    const customers = await ctx.db.query("customers").collect();
    for (const customer of customers) {
      await ctx.db.delete(customer._id);
      deleted += 1;
    }

    const counters = await ctx.db.query("counters").collect();
    for (const counter of counters) {
      await ctx.db.delete(counter._id);
      deleted += 1;
    }

    return { deletedDocuments: deleted };
  },
});
