import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { useQuery } from "convex/react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BellRing,
  Calculator as CalculatorIcon,
  CheckCircle2,
  ClipboardList,
  Crown,
  FileText,
  Lock,
  Plus,
  Sparkles,
  TrendingUp,
  Wallet,
} from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { PlanBadge, ProLock, TrialBadge } from "@/components/Pro";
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
  const me = useQuery(api.users.current);
  const plan = me?.effectivePlan ?? "free";
  const isPro = plan !== "free";
  const isMax = plan === "max";
  const trialDays = me?.trialDaysLeft ?? 0;
  const onTrial = me?.plan === "free" && trialDays > 0;
  const hour = new Date().getHours();
  const greeting =
    hour < 6 ? "늦은 밤이네요" : hour < 12 ? "좋은 아침이에요" : hour < 18 ? "좋은 오후예요" : "좋은 저녁이에요";

  if (summary === undefined) {
    return (
      <div className="grid place-items-center py-24 text-sm text-muted-foreground">
        불러오는 중…
      </div>
    );
  }

  const hasData =
    summary.recentInvoices.length > 0 || summary.unbilledCustomers.length > 0;
  const chartMax = Math.max(...summary.revenueByMonth.map((m) => m.amount), 1);
  const chartTotal = summary.revenueByMonth.reduce((sum, m) => sum + m.amount, 0);

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-primary">
            Overview
          </p>
          <h1 className="mt-1.5 flex flex-wrap items-center gap-2 text-2xl font-semibold sm:text-3xl">
            {greeting}, {me?.username ?? "프리랜서"}님
            <PlanBadge plan={plan} />
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            이번 달 받을 돈과 청구할 작업을 한눈에 봅니다.
          </p>
        </div>
        <div className="flex gap-2">
          <Button asChild variant="outline" className="rounded-lg bg-white">
            <Link to="/calculator">
              <CalculatorIcon className="size-4" />
              계산기
            </Link>
          </Button>
          <Button asChild className="rounded-lg">
            <Link to="/customers">
              <Plus className="size-4" />
              청구서 만들기
            </Link>
          </Button>
        </div>
      </div>

      {onTrial && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-primary/20 bg-gradient-to-r from-accent to-white px-4 py-3">
          <p className="flex flex-wrap items-center gap-2 text-sm">
            <TrialBadge days={trialDays} />
            <span className="text-muted-foreground">
              Pro 기능을 무료로 쓰는 중입니다. {trialDays}일 뒤에 무료 플랜으로
              돌아갑니다.
            </span>
          </p>
          <Button asChild size="sm" variant="outline" className="rounded-lg bg-white">
            <Link to="/upgrade">
              플랜 보기
              <ArrowRight className="size-4" />
            </Link>
          </Button>
        </div>
      )}

      {summary.overdue > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3">
          <p className="flex items-center gap-2 text-sm text-red-800">
            <BellRing className="size-4" />
            연체 청구서 {summary.overdueCount}건,{" "}
            <span className="font-semibold">{formatCurrency(summary.overdue)}</span>
            가 아직 결제되지 않았습니다.
          </p>
          <Button asChild size="sm" variant="outline" className="border-red-200 bg-white">
            <Link to="/invoices">연체 보기</Link>
          </Button>
        </div>
      )}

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
          icon={<ClipboardList className="size-4" />}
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

      <div className="grid gap-5 lg:grid-cols-[1.4fr_1fr]">
        <section className="relative overflow-hidden rounded-2xl border border-border bg-white p-5 sm:p-6">
          <div className="flex items-start justify-between">
            <div>
              <h2 className="flex items-center gap-2 font-semibold">
                <BarChart3 className="size-4 text-primary" />
                월별 매출
                <PlanBadge plan="pro" />
              </h2>
              <p className="mt-1 text-xs text-muted-foreground">
                최근 6개월 결제 금액
              </p>
            </div>
            <div className="text-right">
              <p className="text-[11px] text-muted-foreground">6개월 합계</p>
              <p className="text-lg font-semibold tracking-tight">
                {isPro ? formatCurrency(chartTotal) : "Pro 전용"}
              </p>
            </div>
          </div>

          <div className={cn("mt-6", !isPro && "pointer-events-none blur-[6px] select-none")}>
            <div className="flex h-36 gap-2 sm:gap-3">
              {summary.revenueByMonth.map((month, index) => {
                const height = Math.max(4, Math.round((month.amount / chartMax) * 100));
                const current = index === summary.revenueByMonth.length - 1;
                return (
                  <div key={month.key} className="flex h-full flex-1 flex-col">
                    <div className="flex flex-1 items-end">
                      <div
                        className={cn(
                          "w-full rounded-t-lg transition-colors",
                          current ? "bg-primary" : "bg-primary/25",
                        )}
                        style={{ height: `${height}%` }}
                        title={formatCurrency(month.amount)}
                      />
                    </div>
                    <span
                      className={cn(
                        "mt-2 text-center text-[10px]",
                        current ? "font-semibold text-foreground" : "text-muted-foreground",
                      )}
                    >
                      {month.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {!isPro && (
            <div className="absolute inset-x-0 bottom-0 top-16 flex flex-col items-center justify-center gap-2 bg-gradient-to-t from-white via-white/90 to-white/40 px-6 text-center">
              <span className="grid size-9 place-items-center rounded-xl bg-[#0B1220] text-[#D7F27A]">
                <Lock className="size-4" />
              </span>
              <p className="text-sm font-semibold">매출 분석은 Pro 기능입니다</p>
              <p className="max-w-xs text-xs text-muted-foreground">
                데모 결제로 바로 열 수 있습니다. 실제 결제는 없습니다.
              </p>
              <Button asChild size="sm" className="mt-1 rounded-lg">
                <Link to="/upgrade">Pro 데모 켜기</Link>
              </Button>
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
          <h2 className="flex items-center gap-2 font-semibold">
            <Sparkles className="size-4 text-primary" />
            빠른 실행
          </h2>
          <div className="mt-4 space-y-2">
            {[
              {
                to: "/customers",
                icon: Plus,
                title: "고객 추가",
                body: "이름과 단가를 등록합니다.",
              },
              {
                to: "/calculator",
                icon: CalculatorIcon,
                title: "세금 계산기",
                body: "부가세·원천징수를 계산합니다.",
              },
              {
                to: "/invoices",
                icon: FileText,
                title: "청구서 관리",
                body: "연체와 결제 상태를 봅니다.",
              },
            ].map(({ to, icon: Icon, title, body }) => (
              <Link
                key={to}
                to={to}
                className="group flex items-center gap-3 rounded-xl border border-transparent px-2 py-2.5 transition-colors hover:border-border hover:bg-[#FAFAF7]"
              >
                <span className="grid size-9 shrink-0 place-items-center rounded-lg bg-accent text-primary">
                  <Icon className="size-4" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-sm font-medium">{title}</span>
                  <span className="block text-[11px] text-muted-foreground">
                    {body}
                  </span>
                </span>
                <ArrowUpRight className="size-4 text-muted-foreground opacity-0 transition-opacity group-hover:opacity-100" />
              </Link>
            ))}
          </div>

          {plan === "free" ? (
            <Link
              to="/upgrade"
              className="mt-4 flex items-center justify-between rounded-xl bg-[#0B1220] px-4 py-3 text-white"
            >
              <span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#D7F27A]">
                  <Crown className="size-3.5" />
                  30일 무료 체험
                </span>
                <span className="mt-0.5 block text-[11px] text-white/45">
                  매출 분석 · PDF · 고객 무제한
                </span>
              </span>
              <ArrowRight className="size-4 text-white/50" />
            </Link>
          ) : plan === "pro" ? (
            <Link
              to="/upgrade"
              className="mt-4 flex items-center justify-between rounded-xl bg-[#0B1220] px-4 py-3 text-white"
            >
              <span>
                <span className="flex items-center gap-1.5 text-xs font-semibold text-[#F7D488]">
                  <Sparkles className="size-3.5" />
                  Max로 올리기
                </span>
                <span className="mt-0.5 block text-[11px] text-white/45">
                  고객별 분석 · CSV 내보내기
                </span>
              </span>
              <ArrowRight className="size-4 text-white/50" />
            </Link>
          ) : (
            <div className="mt-4 rounded-xl bg-[#FAFAF7] px-4 py-3">
              <p className="flex items-center gap-1.5 text-xs font-semibold text-primary">
                <TrendingUp className="size-3.5" />
                Max 기능 사용 중
              </p>
              <p className="mt-0.5 text-[11px] text-muted-foreground">
                고객별 분석과 CSV 내보내기를 써 보세요.
              </p>
            </div>
          )}
        </section>
      </div>

      <section className="rounded-2xl border border-border bg-white p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-semibold">
              <TrendingUp className="size-4 text-primary" />
              고객별 매출
              <PlanBadge plan="max" />
            </h2>
            <p className="mt-1 text-xs text-muted-foreground">
              결제된 청구서 기준 상위 고객
            </p>
          </div>
          {isMax && summary.paidByCustomer.length > 0 && (
            <span className="text-xs text-muted-foreground">
              상위 {summary.paidByCustomer.length}명
            </span>
          )}
        </div>

        {isMax ? (
          summary.paidByCustomer.length === 0 ? (
            <p className="mt-6 rounded-xl bg-[#FAFAF7] px-4 py-8 text-center text-sm text-muted-foreground">
              청구서를 결제됨으로 표시하면 고객별 매출이 쌓입니다.
            </p>
          ) : (
            <ul className="mt-5 space-y-3">
              {summary.paidByCustomer.map((customer, index) => {
                const max = summary.paidByCustomer[0]?.total || 1;
                return (
                  <li key={customer._id} className="flex items-center gap-3">
                    <span className="w-4 text-xs font-semibold text-muted-foreground">
                      {index + 1}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-3 text-sm">
                        <p className="truncate font-medium">{customer.name}</p>
                        <span className="shrink-0 font-medium">
                          {formatCurrency(customer.total)}
                        </span>
                      </div>
                      <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                        <div
                          className="h-full rounded-full bg-primary"
                          style={{
                            width: `${Math.max(4, Math.round((customer.total / max) * 100))}%`,
                          }}
                        />
                      </div>
                      <p className="mt-1 text-[11px] text-muted-foreground">
                        결제 {customer.count}건
                      </p>
                    </div>
                  </li>
                );
              })}
            </ul>
          )
        ) : (
          <div className="mt-4">
            <ProLock
              tier="max"
              compact
              title="고객별 매출은 Max 기능입니다"
              description="어느 고객이 가장 많은 매출을 만드는지 한눈에 봅니다."
            />
          </div>
        )}
      </section>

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
                      <p className="truncate text-sm font-medium">{customer.name}</p>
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
