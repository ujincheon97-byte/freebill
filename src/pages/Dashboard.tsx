import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  BellRing,
  CheckCircle2,
  FileText,
  Plus,
  Wallet,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  STATUS_BADGE,
  STATUS_LABEL,
  formatCurrency,
  formatDate,
  daysLeft,
} from "@/lib/format";
import { cn } from "@/lib/utils";

export function Dashboard() {
  const summary = useQuery(api.dashboard.summary);

  if (summary === undefined) {
    return (
      <div className="grid place-items-center py-24 text-sm text-muted-foreground">
        불러오는 중…
      </div>
    );
  }

  const hasData =
    summary.recentInvoices.length > 0 || summary.unbilledCustomers.length > 0;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Overview
          </p>
          <h1 className="mt-1.5 text-2xl font-semibold sm:text-3xl">
            대시보드
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            이번 달 받을 돈과 청구할 작업을 한눈에 봅니다.
          </p>
        </div>
        <Button asChild className="rounded-lg">
          <Link to="/customers">
            <Plus className="size-4" />
            청구서 만들기
          </Link>
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <Stat
          label="미수금"
          hint="발송 후 아직 못 받은 돈"
          value={formatCurrency(summary.outstanding)}
          icon={<Wallet className="size-4" />}
        />
        <Stat
          label="연체"
          hint={`${summary.overdueCount}건 · 마감일 지남`}
          value={formatCurrency(summary.overdue)}
          icon={<BellRing className="size-4" />}
          tone={summary.overdue > 0 ? "danger" : "normal"}
        />
        <Stat
          label="미청구"
          hint={`${summary.unbilledCount}건 · 아직 청구 전`}
          value={formatCurrency(summary.unbilled)}
          icon={<FileText className="size-4" />}
          tone={summary.unbilled > 0 ? "accent" : "normal"}
        />
        <Stat
          label="이번 달 결제"
          hint="받은 돈"
          value={formatCurrency(summary.paidThisMonth)}
          icon={<CheckCircle2 className="size-4" />}
          tone="success"
        />
      </div>

      {summary.overdue > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-red-800">
            <AlertTriangle className="size-4" />
            연체 청구서 {summary.overdueCount}건,{" "}
            <span className="font-semibold">
              {formatCurrency(summary.overdue)}
            </span>
            가 아직 결제되지 않았습니다.
          </p>
          <Button asChild size="sm" variant="outline" className="border-red-200 bg-white">
            <Link to="/invoices">연체 보기</Link>
          </Button>
        </div>
      )}

      {!hasData && (
        <div className="rounded-2xl border border-dashed border-border bg-white p-8">
          <div className="flex flex-col items-start gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="font-semibold">첫 청구서를 만들어 보세요</h2>
              <p className="mt-1 text-sm text-muted-foreground">
                고객을 추가하고 작업을 기록하면 1분 안에 청구서가 나옵니다.
              </p>
            </div>
            <Button asChild variant="outline" className="rounded-lg">
              <Link to="/customers">
                고객 추가
                <ArrowRight className="size-4" />
              </Link>
            </Button>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-border bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-semibold">최근 청구서</h2>
            <Link
              to="/invoices"
              className="text-xs font-medium text-muted-foreground hover:text-foreground"
            >
              전체 보기
            </Link>
          </div>
          {summary.recentInvoices.length === 0 ? (
            <p className="border-t border-border px-5 py-10 text-center text-sm text-muted-foreground">
              아직 청구서가 없습니다.
            </p>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {summary.recentInvoices.map((invoice) => {
                const left = daysLeft(invoice.dueDate);
                return (
                  <li key={invoice._id}>
                    <Link
                      to={`/invoices/${invoice._id}`}
                      className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAFAF7]"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium">
                          {invoice.number}
                        </p>
                        <p className="truncate text-xs text-muted-foreground">
                          {invoice.customerName} · 마감 {formatDate(invoice.dueDate)}
                          {invoice.status === "pending" && left >= 0 && (
                            <span className="text-amber-700"> · D-{left}</span>
                          )}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-medium">
                          {formatCurrency(invoice.total)}
                        </p>
                        <Badge
                          variant={STATUS_BADGE[invoice.status]}
                          className="mt-0.5 px-1.5 py-0 text-[10px]"
                        >
                          {STATUS_LABEL[invoice.status]}
                        </Badge>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-white">
          <div className="flex items-center justify-between px-5 py-4">
            <h2 className="font-semibold">청구할 작업</h2>
            <span className="text-xs text-muted-foreground">
              {summary.unbilledCount}건
            </span>
          </div>
          {summary.unbilledCustomers.length === 0 ? (
            <p className="border-t border-border px-5 py-10 text-center text-sm text-muted-foreground">
              청구할 작업이 없습니다. 모두 청구했어요.
            </p>
          ) : (
            <ul className="divide-y divide-border border-t border-border">
              {summary.unbilledCustomers.map((customer) => (
                <li key={customer._id}>
                  <Link
                    to={`/customers/${customer._id}`}
                    className="flex items-center gap-3 px-5 py-3.5 transition-colors hover:bg-[#FAFAF7]"
                  >
                    <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent text-xs font-semibold text-primary">
                      {customer.name.slice(0, 1)}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium">
                        {customer.name}
                      </p>
                      <p className="truncate text-xs text-muted-foreground">
                        {customer.company || "회사 없음"} · {customer.count}건
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-medium">
                        {formatCurrency(customer.total)}
                      </span>
                      <ArrowUpRight className="size-3.5 text-muted-foreground" />
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

function Stat({
  label,
  hint,
  value,
  icon,
  tone = "normal",
}: {
  label: string;
  hint: string;
  value: string;
  icon: ReactNode;
  tone?: "normal" | "danger" | "accent" | "success";
}) {
  return (
    <div className="rounded-2xl border border-border bg-white p-4 sm:p-5">
      <div className="flex items-center justify-between">
        <p className="text-sm text-muted-foreground">{label}</p>
        <span
          className={cn(
            "grid size-8 place-items-center rounded-lg bg-muted text-muted-foreground",
            tone === "danger" && "bg-red-50 text-red-600",
            tone === "accent" && "bg-accent text-primary",
            tone === "success" && "bg-emerald-50 text-emerald-700",
          )}
        >
          {icon}
        </span>
      </div>
      <p
        className={cn(
          "mt-3 text-xl font-semibold tracking-tight sm:text-2xl",
          tone === "danger" && "text-red-600",
        )}
      >
        {value}
      </p>
      <p className="mt-1 text-xs text-muted-foreground">{hint}</p>
    </div>
  );
}
