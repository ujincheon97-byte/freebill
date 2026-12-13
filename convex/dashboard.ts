import { query } from "./_generated/server";
import { effectiveStatus, requireUserId, today } from "./lib";

/** One query for the dashboard: money at risk, unbilled work, recent invoices. */
export const summary = query({
  args: {},
  handler: async (ctx) => {
    const userId = await requireUserId(ctx);
    const [invoices, customers, workItems] = await Promise.all([
      ctx.db
        .query("invoices")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("customers")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
      ctx.db
        .query("workItems")
        .withIndex("by_user", (q) => q.eq("userId", userId))
        .collect(),
    ]);

    const month = today().slice(0, 7);
    const customerName = new Map(customers.map((c) => [c._id, c.name]));

    const now = new Date();
    const revenueByMonth = Array.from({ length: 6 }, (_, index) => {
      const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
      const paid = invoices.filter(
        (invoice) =>
          invoice.status === "paid" &&
          invoice.paidAt !== undefined &&
          new Date(invoice.paidAt).toISOString().slice(0, 7) === key,
      );
      return {
        key,
        label: `${date.getMonth() + 1}월`,
        amount: paid.reduce((sum, invoice) => sum + invoice.total, 0),
      };
    });

    let outstanding = 0;
    let overdue = 0;
    let overdueCount = 0;
    let paidThisMonth = 0;
    let issuedThisMonth = 0;

    const rows = invoices.map((invoice) => {
      const status = effectiveStatus(invoice.status, invoice.dueDate);
      if (status === "pending" || status === "overdue") {
        outstanding += invoice.total;
      }
      if (status === "overdue") {
        overdue += invoice.total;
        overdueCount += 1;
      }
      if (invoice.issueDate.startsWith(month)) {
        issuedThisMonth += invoice.total;
      }
      if (
        invoice.status === "paid" &&
        invoice.paidAt !== undefined &&
        new Date(invoice.paidAt).toISOString().slice(0, 7) === month
      ) {
        paidThisMonth += invoice.total;
      }
      return {
        _id: invoice._id,
        number: invoice.number,
        total: invoice.total,
        issueDate: invoice.issueDate,
        dueDate: invoice.dueDate,
        status,
        customerName: customerName.get(invoice.customerId) ?? "삭제된 고객",
      };
    });

    const paidByCustomer = customers
      .map((customer) => {
        const paid = invoices.filter(
          (invoice) =>
            invoice.customerId === customer._id && invoice.status === "paid",
        );
        return {
          _id: customer._id,
          name: customer.name,
          company: customer.company,
          total: paid.reduce((sum, invoice) => sum + invoice.total, 0),
          count: paid.length,
        };
      })
      .filter((customer) => customer.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    const unbilledByCustomer = customers
      .map((customer) => {
        const items = workItems.filter(
          (item) =>
            item.customerId === customer._id && item.invoiceId === undefined,
        );
        return {
          _id: customer._id,
          name: customer.name,
          company: customer.company,
          count: items.length,
          total: items.reduce((sum, item) => sum + item.amount, 0),
        };
      })
      .filter((customer) => customer.count > 0)
      .sort((a, b) => b.total - a.total);

    return {
      outstanding,
      overdue,
      overdueCount,
      paidThisMonth,
      issuedThisMonth,
      revenueByMonth,
      paidByCustomer,
      unbilled: unbilledByCustomer.reduce((sum, c) => sum + c.total, 0),
      unbilledCount: unbilledByCustomer.reduce((sum, c) => sum + c.count, 0),
      recentInvoices: rows
        .sort((a, b) => b.issueDate.localeCompare(a.issueDate))
        .slice(0, 5),
      unbilledCustomers: unbilledByCustomer.slice(0, 4),
    };
  },
});
