import { Link, NavLink, Outlet } from "react-router-dom";
import { useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { FileText, LayoutDashboard, LogOut, Users } from "lucide-react";
import { api } from "../../convex/_generated/api";
import { Button } from "./ui/button";
import { SiteFooter } from "./SiteFooter";
import { cn } from "@/lib/utils";

const NAV = [
  { to: "/dashboard", label: "대시보드", icon: LayoutDashboard },
  { to: "/customers", label: "고객", icon: Users },
  { to: "/invoices", label: "청구서", icon: FileText },
];

export function Layout() {
  const { signOut } = useAuthActions();
  const me = useQuery(api.users.current);
  const initial = me?.username?.slice(0, 1).toUpperCase() ?? "F";

  return (
    <div className="flex min-h-screen bg-background">
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col bg-[#0B1220] text-white md:flex">
        <Link to="/dashboard" className="flex items-center gap-2.5 px-5 py-6">
          <span className="grid size-9 place-items-center rounded-xl bg-[#D7F27A] text-sm font-black text-[#0B1220]">
            F
          </span>
          <span>
            <span className="block text-sm font-semibold leading-tight">
              Freebill
            </span>
            <span className="block text-[11px] text-white/40">
              by Freesm
            </span>
          </span>
        </Link>

        <p className="px-6 pb-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">
          Manage
        </p>
        <nav className="flex flex-1 flex-col gap-1 px-3">
          {NAV.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/55 transition-colors hover:bg-white/[0.06] hover:text-white",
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

        <div className="border-t border-white/10 p-3">
          <div className="flex items-center gap-2.5 rounded-lg px-2 py-2">
            <span className="grid size-8 shrink-0 place-items-center rounded-full bg-white/10 text-xs font-semibold">
              {initial}
            </span>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">
                {me?.username ?? "…"}
              </p>
              <p className="text-[11px] text-white/35">무료 플랜</p>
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
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between bg-[#0B1220] px-4 text-white md:hidden">
          <Link to="/dashboard" className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-[#D7F27A] text-xs font-black text-[#0B1220]">
              F
            </span>
            <span className="font-semibold">Freebill</span>
          </Link>
          <div className="flex items-center gap-0.5">
            {NAV.map(({ to, label, icon: Icon }) => (
              <NavLink
                key={to}
                to={to}
                aria-label={label}
                className={({ isActive }) =>
                  cn(
                    "rounded-lg p-2 text-white/50",
                    isActive && "bg-white/10 text-[#D7F27A]",
                  )
                }
              >
                <Icon className="size-5" />
              </NavLink>
            ))}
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

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
          <Outlet />
        </main>
        <SiteFooter />
      </div>
    </div>
  );
}
