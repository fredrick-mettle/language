"use client";

import { Moon, Sun } from "lucide-react";
import { useProgress } from "@/components/progress-provider";
import { cn } from "@/lib/utils";

export function ThemeToggle({
  variant = "icon",
  className,
}: {
  variant?: "icon" | "row";
  className?: string;
}) {
  const { progress, hydrated, updateSettings } = useProgress();
  const isLight = hydrated && progress.settings.theme === "light";
  const next = isLight ? "dark" : "light";
  const Icon = isLight ? Sun : Moon;
  const label = `Switch to ${next} mode`;

  function toggle() {
    updateSettings({ theme: next });
  }

  if (variant === "row") {
    return (
      <button
        type="button"
        onClick={toggle}
        className={cn(
          "flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 text-left transition hover:border-line-strong",
          className
        )}
        aria-label={label}
        title={label}
      >
        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-muted">
          <Icon className="size-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-xs font-semibold">
            {isLight ? "Light theme" : "Dark theme"}
          </span>
          <span className="block text-[11px] text-muted">{label}</span>
        </span>
        <span className="size-1.5 shrink-0 rounded-full bg-brand" aria-hidden="true" />
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={toggle}
      className={cn("icon-btn", className)}
      aria-label={label}
      title={label}
    >
      <Icon className="size-4" />
    </button>
  );
}
