import type { Language } from "@/lib/content";
import { cn, readableAccent } from "@/lib/utils";

const sizes = {
  sm: "size-9 rounded-xl text-sm",
  md: "size-12 rounded-2xl text-lg",
  lg: "size-16 rounded-[1.35rem] text-2xl",
  xl: "size-24 rounded-[1.85rem] text-4xl",
};

export function LanguageMark({
  language,
  size = "md",
  className,
}: {
  language: Language;
  size?: keyof typeof sizes;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative grid shrink-0 place-items-center overflow-hidden font-display font-semibold text-[#12140a] shadow-lg shadow-black/20",
        sizes[size],
        className
      )}
      style={{
        backgroundImage: `linear-gradient(140deg, ${language.accent.from}, ${language.accent.to})`,
      }}
      aria-hidden="true"
    >
      <span className="absolute inset-0 bg-[radial-gradient(circle_at_30%_20%,rgba(255,255,255,0.45),transparent_55%)]" />
      <span className="relative">{language.monogram}</span>
    </span>
  );
}

export function LanguagePill({
  language,
  className,
}: {
  language: Language;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium",
        className
      )}
      style={{
        borderColor: `color-mix(in srgb, ${language.accent.to} 30%, transparent)`,
        backgroundColor: `color-mix(in srgb, ${language.accent.to} 12%, transparent)`,
        color: readableAccent(language.accent.from),
      }}
    >
      <span
        className="size-1.5 rounded-full"
        style={{ backgroundColor: language.accent.to }}
      />
      {language.name}
    </span>
  );
}
