import { Link } from "react-router-dom";
import { Crown, Gem, Lock, Sparkles } from "lucide-react";
import type { EffectivePlan } from "@/lib/plans";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function PlanBadge({
  plan,
  className,
}: {
  plan: EffectivePlan;
  className?: string;
}) {
  if (plan === "free") return null;
  if (plan === "max") {
    return (
      <span
        className={cn(
          "inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F7D488] to-[#E3A63C] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#3A2606]",
          className,
        )}
      >
        <Gem className="size-3" />
        MAX
      </span>
    );
  }
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-[#0B1220] px-2 py-0.5 text-[10px] font-bold tracking-wide text-[#D7F27A]",
        className,
      )}
    >
      <Crown className="size-3" />
      PRO
    </span>
  );
}

/** Older call sites use ProBadge; keep it for the Pro tier. */
export function ProBadge({ className }: { className?: string }) {
  return <PlanBadge plan="pro" className={className} />;
}

export function TrialBadge({
  days,
  className,
}: {
  days: number;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full border border-primary/25 bg-accent px-2 py-0.5 text-[10px] font-semibold text-primary",
        className,
      )}
    >
      <Sparkles className="size-3" />
      체험 D-{days}
    </span>
  );
}

/** Drop-in replacement content for a locked panel. */
export function ProLock({
  title,
  description,
  tier = "pro",
  compact = false,
}: {
  title: string;
  description: string;
  tier?: "pro" | "max";
  compact?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-[#FAFAF7] text-center",
        compact ? "gap-2 px-4 py-6" : "gap-3 px-6 py-12",
      )}
    >
      <span className="grid size-10 place-items-center rounded-xl bg-white shadow-sm">
        <Lock className="size-4 text-primary" />
      </span>
      <div>
        <p className="flex items-center justify-center gap-1.5 text-sm font-semibold">
          {title}
          <PlanBadge plan={tier} />
        </p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Button asChild size="sm" className="rounded-lg">
        <Link to="/upgrade">데모로 잠금 해제</Link>
      </Button>
    </div>
  );
}
