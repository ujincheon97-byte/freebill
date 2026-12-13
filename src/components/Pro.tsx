import { Link } from "react-router-dom";
import { Crown, Lock } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function ProBadge({ className }: { className?: string }) {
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

/** Drop-in replacement content for a Pro-only panel. */
export function ProLock({
  title,
  description,
  compact = false,
}: {
  title: string;
  description: string;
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
          <ProBadge />
        </p>
        <p className="mt-1 max-w-sm text-xs leading-relaxed text-muted-foreground">
          {description}
        </p>
      </div>
      <Button asChild size="sm" className="rounded-lg">
        <Link to="/upgrade">Pro 데모 켜기</Link>
      </Button>
    </div>
  );
}
