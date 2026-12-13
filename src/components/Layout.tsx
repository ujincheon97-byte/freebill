import { Link, NavLink, Outlet } from "react-router-dom";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import {
  Calculator,
  Crown,
  FileText,
  LayoutDashboard,
  LogOut,
  Sparkles,
  Users,
} from "lucide-react";
import type { EffectivePlan } from "@/lib/plans";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import { SiteFooter } from "./SiteFooter";
import { LogoMark, Wordmark } from "./Logo";
import { PlanBadge, TrialBadge } from "./Pro";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { to: "/customers", label: "고객", icon: Users },
  { to: "/invoices", label: "청구서", icon: FileText },
  { to: "/calculator", label: "계산기", icon: Calculator },
];

export function Layout() {
  const { signOut } = useAuthActions();
  const me = useQuery(api.users.current);
  const initial = me?.username?.slice(0, 1).toUpperCase() ?? "F";
  const plan: EffectivePlan = me?.effectivePlan ?? "free";
  const isPaid = plan !== "free";
  const onTrial =
    me?.plan === "free" && (me?.trialDaysLeft ?? 0) > 0;
  const trialDays = me?.trialDaysLeft ?? 0;

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#0B1220] text-white md:flex print:hidden">
        <div className="px-5 pb-2 pt-6">
          <Link to="/dashboard">
            <Wordmark tone="light" />
          </Link>
        </div>

        <p className="px-6 pb-2 pt-5 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
          Manage
        </p>
        <nav className="flex flex-col gap-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white",
                  isActive && "bg-white/[0.08] text-white",
                )
              }
            >
              {({ isActive }) => (
                <>
                  <Icon
                    className={cn(
                      "size-4",
                      isActive ? "text-[#D7F27A]" : "text-white/40",
                    )}
                  />
                  {label}
                  {isActive && (
                    <span className="ml-auto size-1.5 rounded-full bg-[#D7F27A]" />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="mt-5 px-3">
          {isPaid ? (
            <Link
              to="/upgrade"
              className="block rounded-xl border border-white/10 bg-white/[0.05] p-3.5"
            >
              <p className="flex items-center gap-1.5 text-xs font-semibold text-[#D7F27A]">
                <Crown className="size-3.5" />
                {plan === "max" ? "Max 사용 중" : "Pro 사용 중"}
                {onTrial && <TrialBadge days={trialDays} />}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-white/45">
                {plan === "max"
                  ? "고객별 분석과 CSV까지 열려 있습니다."
                  : "더 깊은 분석이 필요하면 Max로 올리세요."}
              </p>
            </Link>
          ) : (
            <Link
              to="/upgrade"
              className="block rounded-xl bg-gradient-to-br from-[#D7F27A] to-[#A9D34F] p-3.5 text-[#0B1220]"
            >
              <p className="flex items-center gap-1.5 text-xs font-bold">
                <Sparkles className="size-3.5" />
                30일 무료 체험
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-[#0B1220]/65">
                매출 분석, PDF 인쇄, 고객 무제한을 먼저 써 보세요.
              </p>
            </Link>
          )}
        </div>

        <div className="mt-auto border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="flex items-center gap-1.5 truncate text-sm font-medium">
                {me?.username ?? "…"}
                <PlanBadge plan={plan} />
              </p>
              <p className="text-[11px] text-white/35">
                {plan === "free"
                  ? "무료 플랜"
                  : plan === "pro"
                    ? onTrial
                      ? "Pro 체험 중"
                      : "Pro 플랜"
                    : "Max 플랜"}
              </p>
            </div>
            <Button
              variant="ghost"
              size="icon"
              className="size-8 text-white/40 hover:bg-white/10 hover:text-white"
              onClick={() => signOut()}
              aria-label="로그아웃"
            >
              <LogOut className="size-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-2 bg-[#0B1220] px-3 text-white md:hidden print:hidden">
          <Link to="/dashboard" className="flex items-center gap-2">
            <LogoMark className="size-8" />
            <span className="text-sm font-semibold">Freebill</span>
            <PlanBadge plan={plan} />
          </Link>
          <div className="flex items-center gap-0">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg p-1.5 text-white/50",
                    isActive && "bg-white/10 text-[#D7F27A]",
                  )
                }
              >
                <Icon className="size-5" />
              </NavLink>
            ))}
            <NavLink
              to="/upgrade"
              aria-label="요금제"
              className={({ isActive }) =>
                cn(
                  "rounded-lg p-1.5 text-white/50",
                  isActive && "bg-white/10 text-[#D7F27A]",
                )
              }
            >
              <Crown className="size-5" />
            </NavLink>
            <Button
              variant="ghost"
              size="icon"
              className="text-white/50 hover:bg-white/10 hover:text-white"
              onClick={() => signOut()}
              aria-label="로그아웃"
            >
              <LogOut className="size-5" />
            </Button>
          </div>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10 print:max-w-none print:px-0 print:py-0">
          <Outlet />
        </main>
        <SiteFooter className="print:hidden" />
      </div>
    </div>
  );
}
