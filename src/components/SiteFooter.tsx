import { cn } from "@/lib/utils";

export function SiteFooter({ className }: { className?: string }) {
  return (
    <footer className={cn("border-t border-border/70", className)}>
      <div className="mx-auto flex w-full max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-xs text-muted-foreground sm:flex-row sm:px-6">
        <p className="flex items-center gap-2">
          <span className="grid size-5 place-items-center rounded-md bg-primary/10 text-[10px] font-bold text-primary">
            F
          </span>
          <span className="font-semibold tracking-tight text-foreground">
            Freesm
          </span>
          <span className="text-border">|</span>
          <span>© 2026 Freesm. All rights reserved.</span>
        </p>
        <p>
          Made by{" "}
          <span className="font-medium text-foreground">Ujin</span>
        </p>
      </div>
    </footer>
  );
}
