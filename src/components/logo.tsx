import Link from "next/link";
import { cn } from "@/lib/utils";

export function LogoMark({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "relative grid size-9 shrink-0 place-items-center overflow-hidden rounded-[11px] bg-brand",
        className
      )}
      aria-hidden="true"
    >
      <svg viewBox="0 0 32 32" className="size-6" fill="none">
        <circle cx="16" cy="16" r="9.25" stroke="var(--brand-ink)" strokeWidth="1.9" />
        <ellipse
          cx="16"
          cy="16"
          rx="4.4"
          ry="9.25"
          stroke="var(--brand-ink)"
          strokeWidth="1.5"
        />
        <path
          d="M7.2 12.8h17.6M7.2 19.2h17.6"
          stroke="var(--brand-ink)"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    </span>
  );
}

export function Logo({
  className,
  href = "/",
  showWordmark = true,
}: {
  className?: string;
  href?: string;
  showWordmark?: boolean;
}) {
  return (
    <Link
      href={href}
      className={cn("inline-flex items-center gap-2.5", className)}
      aria-label="Lingua home"
    >
      <LogoMark />
      {showWordmark && (
        <span className="font-display text-[1.35rem] font-semibold leading-none tracking-tight">
          lingua<span className="text-brand">.</span>
        </span>
      )}
    </Link>
  );
}
