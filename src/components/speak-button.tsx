"use client";

import { Volume2 } from "lucide-react";
import { useState } from "react";
import { speak } from "@/lib/tts";
import { cn } from "@/lib/utils";

export function SpeakButton({
  text,
  locale,
  slow = false,
  variant = "icon",
  className,
  label,
}: {
  text: string;
  locale: string;
  slow?: boolean;
  variant?: "icon" | "pill" | "hero";
  className?: string;
  label?: string;
}) {
  const [playing, setPlaying] = useState(false);

  function handleClick(event: React.MouseEvent) {
    event.stopPropagation();
    event.preventDefault();
    const ok = speak(text, locale, { rate: slow ? 0.58 : 0.92 });
    if (ok) {
      setPlaying(true);
      window.setTimeout(() => setPlaying(false), 900);
    }
  }

  const classNameBase = cn(
    "inline-flex items-center justify-center transition active:scale-95",
    variant === "icon" &&
      "size-10 shrink-0 rounded-full border border-line bg-surface-2 text-muted hover:border-line-strong hover:text-fg",
    variant === "pill" &&
      "gap-2 rounded-full border border-line bg-surface px-3.5 py-2 text-xs font-medium text-muted hover:border-line-strong hover:text-fg",
    variant === "hero" &&
      "size-14 shrink-0 rounded-full bg-brand text-brand-ink shadow-[0_12px_30px_-10px_rgba(214,244,95,0.6)] hover:brightness-105",
    playing && "text-brand",
    className
  );

  return (
    <button
      type="button"
      onClick={handleClick}
      className={classNameBase}
      aria-label={label ?? `Play pronunciation: ${text}`}
      title={label ?? "Play pronunciation"}
    >
      <Volume2
        className={cn(
          variant === "hero" ? "size-6" : variant === "pill" ? "size-4" : "size-[18px]",
          playing && "animate-pulse"
        )}
        strokeWidth={2}
      />
      {variant === "pill" && <span>{label ?? (slow ? "Slow" : "Listen")}</span>}
    </button>
  );
}

export function SpeakSlowButton({
  text,
  locale,
  className,
}: {
  text: string;
  locale: string;
  className?: string;
}) {
  return (
    <SpeakButton
      text={text}
      locale={locale}
      slow
      variant="pill"
      label="Slow"
      className={className}
    />
  );
}
