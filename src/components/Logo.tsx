import { cn } from "@/lib/utils";

/** Freebill mark: a receipt with a check. */
export function LogoMark({
  className,
  tone = "lime",
}: {
  className?: string;
  tone?: "lime" | "green" | "plain";
}) {
  return (
    <span
      className={cn(
        "grid shrink-0 place-items-center rounded-[10px]",
        tone === "lime" && "bg-[#D7F27A] text-[#0B1220]",
        tone === "green" && "bg-primary text-primary-foreground",
        tone === "plain" && "bg-primary/10 text-primary",
        className,
      )}
    >
      <svg viewBox="0 0 24 24" fill="none" className="size-[62%]">
        <path
          d="M6 3.5h9.5L19 7v13.5H6z"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M15 3.5V7h4"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinejoin="round"
        />
        <path
          d="M9 11h6M9 14.5h3.5"
          stroke="currentColor"
          strokeWidth="1.7"
          strokeLinecap="round"
        />
        <path
          d="m13.5 17.6 1.5 1.5 2.7-2.9"
          stroke="currentColor"
          strokeWidth="1.9"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export function Wordmark({
  className,
  subtitle = "by Freesm",
  tone = "dark",
}: {
  className?: string;
  subtitle?: string | null;
  tone?: "dark" | "light";
}) {
  return (
    <span className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="size-9" />
      <span className="leading-tight">
        <span
          className={cn(
            "block text-[15px] font-semibold tracking-tight",
            tone === "light" ? "text-white" : "text-foreground",
          )}
        >
          Freebill
        </span>
        {subtitle && (
          <span
            className={cn(
              "block text-[10px]",
              tone === "light" ? "text-white/40" : "text-muted-foreground",
            )}
          >
            {subtitle}
          </span>
        )}
      </span>
    </span>
  );
}
