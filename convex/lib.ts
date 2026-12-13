import { getAuthUserId } from "@convex-dev/auth/server";
import type { MutationCtx, QueryCtx } from "./_generated/server";

export async function requireUserId(ctx: QueryCtx | MutationCtx) {
  const userId = await getAuthUserId(ctx);
  if (userId === null) {
    throw new Error("로그인이 필요합니다.");
  }
  return userId;
}

/** Today in UTC as YYYY-MM-DD. Invoice dates are plain day strings. */
export function today() {
  return new Date().toISOString().slice(0, 10);
}

export function addDays(day: string, days: number) {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

/**
 * Overdue is derived, never stored: a pending invoice past its due date.
 */
export function effectiveStatus(
  status: "draft" | "pending" | "paid",
  dueDate: string,
): "draft" | "pending" | "paid" | "overdue" {
  if (status === "pending" && dueDate < today()) {
    return "overdue";
  }
  return status;
}
