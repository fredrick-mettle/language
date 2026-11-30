"use client";

import {
  ArrowLeft,
  ArrowRight,
  Flame,
  Layers3,
  RotateCcw,
  Sparkles,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Confetti } from "@/components/confetti";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar, ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { SpeakButton } from "@/components/speak-button";
import { getLanguage } from "@/lib/content";
import type { StudyCard } from "@/lib/study";
import { speak } from "@/lib/tts";
import { cn } from "@/lib/utils";

type Rating = "again" | "hard" | "good" | "easy";

const RATINGS: {
  id: Rating;
  label: string;
  hint: string;
  className: string;
}[] = [
  { id: "again", label: "Again", hint: "soon", className: "border-bad/30 text-bad hover:bg-bad/10" },
  { id: "hard", label: "Hard", hint: "2 days", className: "border-warn/30 text-warn hover:bg-warn/10" },
  { id: "good", label: "Got it", hint: "4 days", className: "border-good/30 text-good hover:bg-good/10" },
  { id: "easy", label: "Easy", hint: "2 weeks", className: "border-[#7cb0ff]/30 text-[#7cb0ff] hover:bg-[#7cb0ff]/10" },
];

const RATING_MAP: Record<
  Rating,
  { correct: boolean; box: number; xp: number }
> = {
  again: { correct: false, box: 0, xp: 1 },
  hard: { correct: true, box: 1, xp: 2 },
  good: { correct: true, box: 3, xp: 3 },
  easy: { correct: true, box: 5, xp: 4 },
};

export function FlashcardSession({
  cards: initialCards,
  title,
  onExit,
}: {
  cards: StudyCard[];
  title: string;
  onExit: () => void;
}) {
  const { rateCard, awardXp } = useProgress();
  const [cards, setCards] = useState(initialCards);
  const [index, setIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [counts, setCounts] = useState<Record<Rating, number>>({
    again: 0,
    hard: 0,
    good: 0,
    easy: 0,
  });
  const [xp, setXp] = useState(0);
  const [finished, setFinished] = useState(false);

  const card = cards[index];
  const language = card ? getLanguage(card.lang) : undefined;
  const total = cards.length;
  const percent = total ? (index / total) * 100 : 0;

  useEffect(() => {
    if (!finished) return;
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [finished]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (finished || !card) return;
      if (event.code === "Space" || event.key === "Enter") {
        event.preventDefault();
        if (!flipped) setFlipped(true);
        return;
      }
      if (flipped) {
        const rating = RATINGS[Number(event.key) - 1];
        if (rating) rate(rating.id);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function rate(rating: Rating) {
    if (!card || finished) return;
    const config = RATING_MAP[rating];
    rateCard(card.lang, card.vocab.id, config.correct, config.box);
    awardXp(config.xp);
    setXp((value) => value + config.xp);
    setCounts((previous) => ({ ...previous, [rating]: previous[rating] + 1 }));
    if (index + 1 >= total) {
      setFinished(true);
    } else {
      setIndex((value) => value + 1);
      setFlipped(false);
    }
  }

  function restart() {
    setCards([...initialCards]);
    setIndex(0);
    setFlipped(false);
    setCounts({ again: 0, hard: 0, good: 0, easy: 0 });
    setXp(0);
    setFinished(false);
  }

  if (total === 0) {
    return (
      <EmptySession title={title} onExit={onExit} />
    );
  }

  if (finished) {
    const recalled = counts.hard + counts.good + counts.easy;
    const accuracy = total ? Math.round((recalled / total) * 100) : 0;
    return (
      <div className="relative mx-auto max-w-xl">
        {accuracy >= 70 && <Confetti count={26} />}
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-fg"
        >
          <ArrowLeft className="size-3.5" /> Back to practice
        </button>
        <div className="reveal mt-6 rounded-4xl border border-line bg-surface p-7 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-brand-ink">
            <Sparkles className="size-6" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            Session complete
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {accuracy >= 80 ? "Beautiful recall." : "Good work today."}
          </h1>
          <p className="mt-2 text-sm text-muted">{title}</p>

          <div className="mt-6 flex items-center justify-center gap-6">
            <ProgressRing value={accuracy} size={100} stroke={8}>
              <span className="text-center">
                <span className="block font-display text-2xl font-semibold leading-none">
                  {accuracy}%
                </span>
                <span className="text-[9px] uppercase tracking-wider text-faint">
                  recall
                </span>
              </span>
            </ProgressRing>
            <div className="grid grid-cols-2 gap-2 text-left text-xs">
              <div>
                <p className="font-display text-lg font-semibold">+{xp}</p>
                <p className="text-faint">XP earned</p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold">{total}</p>
                <p className="text-faint">cards reviewed</p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-good">{recalled}</p>
                <p className="text-faint">remembered</p>
              </div>
              <div>
                <p className="font-display text-lg font-semibold text-bad">{counts.again}</p>
                <p className="text-faint">to revisit</p>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2 text-[11px]">
            {RATINGS.map((rating) => (
              <span
                key={rating.id}
                className={cn("rounded-full border px-2.5 py-1", rating.className)}
              >
                {rating.label}: {counts[rating.id]}
              </span>
            ))}
          </div>

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={restart} className="btn btn-ghost flex-1">
              <RotateCcw className="size-4" /> Review again
            </button>
            <Link href="/learn" className="btn btn-primary flex-1">
              Back to learning <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
        <div className="mt-4 flex items-center justify-center gap-2 rounded-2xl border border-line bg-surface/50 px-4 py-3 text-[11px] text-muted">
          <Flame className="size-4 text-brand" />
          Cards you rated are scheduled for their next review automatically.
        </div>
      </div>
    );
  }

  if (!card || !language) return null;

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="icon-btn size-9"
          aria-label="Exit review"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1">
          <ProgressBar value={percent} color={language.accent.to} />
        </div>
        <span className="text-[11px] font-medium text-muted">
          {index + 1} / {total}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LanguageMark language={language} size="sm" className="!size-7 !rounded-lg !text-[10px]" />
          <span className="text-sm font-medium">{language.name}</span>
          <span className="chip !py-1 !text-[10px]">{card.vocab.category}</span>
        </div>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-brand">
          <Flame className="size-3.5" /> +{xp} XP
        </span>
      </div>

      <div className="flip-scene mt-5">
        <div
          className={cn(
            "flip-card relative min-h-[360px] w-full sm:min-h-[400px]",
            flipped && "is-flipped"
          )}
        >
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className={cn(
              "flip-face card absolute inset-0 flex w-full flex-col items-center justify-center overflow-hidden p-7 text-center",
              flipped && "pointer-events-none"
            )}
            aria-label="Show answer"
          >
            <div
              className="pointer-events-none absolute -top-20 left-1/2 size-56 -translate-x-1/2 rounded-full opacity-20 blur-3xl"
              style={{ background: language.accent.to }}
            />
            <span className="relative text-[10px] uppercase tracking-[0.18em] text-faint">
              {language.name} → {language.mode === "vocabulary" ? "meaning" : "English"}
            </span>
            <p
              className="relative mt-5 font-display text-4xl font-medium leading-tight tracking-tight sm:text-5xl"
              dir={language.script.direction}
            >
              {card.vocab.target}
            </p>
            {card.vocab.roman && (
              <p className="relative mt-2 text-sm text-muted">{card.vocab.roman}</p>
            )}
            <div className="relative mt-5 flex items-center gap-2">
              <span
                role="button"
                tabIndex={0}
                onClick={(event) => {
                  event.stopPropagation();
                  speak(card.vocab.target, language.ttsLocale);
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.stopPropagation();
                    speak(card.vocab.target, language.ttsLocale);
                  }
                }}
                className="grid size-9 place-items-center rounded-full border border-line bg-surface-2 text-muted transition hover:text-fg"
                aria-label="Play pronunciation"
              >
                <Volume2 className="size-4" />
              </span>
              <span className="text-[11px] text-faint">Tap the card to reveal</span>
            </div>
            <span className="absolute bottom-4 left-1/2 -translate-x-1/2 text-[10px] uppercase tracking-[0.16em] text-faint/70">
              {card.vocab.note ?? ""}
            </span>
          </button>

          <div
            className={cn(
              "flip-face flip-back card absolute inset-0 flex w-full flex-col items-center justify-center overflow-hidden p-7 text-center",
              !flipped && "pointer-events-none"
            )}
          >
            <div
              className="pointer-events-none absolute -top-20 left-1/2 size-56 -translate-x-1/2 rounded-full opacity-10 blur-3xl"
              style={{ background: language.accent.to }}
            />
            <span className="relative text-[10px] uppercase tracking-[0.18em] text-faint">
              {language.mode === "vocabulary" ? "Meaning" : "English"}
            </span>
            <p className="relative mt-5 font-display text-3xl font-medium leading-snug tracking-tight sm:text-4xl">
              {card.vocab.english}
            </p>
            <div className="relative mt-4 h-px w-16 bg-line-strong" />
            <p className="relative mt-4 font-serif text-2xl italic text-muted" dir={language.script.direction}>
              {card.vocab.target}
            </p>
            {card.vocab.roman && (
              <p className="relative mt-1 text-xs text-faint">{card.vocab.roman}</p>
            )}
            <div className="relative mt-5 flex items-center gap-2">
              <SpeakButton text={card.vocab.target} locale={language.ttsLocale} variant="pill" />
              <button
                type="button"
                onClick={() => setFlipped(false)}
                className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3.5 py-2 text-xs text-muted transition hover:text-fg"
              >
                Hide
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5">
        {flipped ? (
          <>
            <p className="mb-2 text-center text-[11px] uppercase tracking-[0.16em] text-faint">
              How well did you know it?
            </p>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
              {RATINGS.map((rating, ratingIndex) => (
                <button
                  key={rating.id}
                  type="button"
                  onClick={() => rate(rating.id)}
                  className={cn(
                    "group rounded-2xl border bg-surface px-3 py-3 text-left transition hover:-translate-y-0.5",
                    rating.className
                  )}
                >
                  <span className="flex items-baseline justify-between">
                    <span className="text-sm font-semibold">{rating.label}</span>
                    <span className="text-[9px] text-faint">{ratingIndex + 1}</span>
                  </span>
                  <span className="mt-0.5 block text-[10px] opacity-70">
                    {rating.hint}
                  </span>
                </button>
              ))}
            </div>
            <p className="mt-2 text-center text-[10px] text-faint">
              Again = didn&apos;t recall · Hard = struggled · Got it = recalled · Easy = instant
            </p>
          </>
        ) : (
          <button
            type="button"
            onClick={() => setFlipped(true)}
            className="btn btn-primary h-12 w-full"
          >
            <Layers3 className="size-4" /> Show answer
          </button>
        )}
      </div>
    </div>
  );
}

function EmptySession({ title, onExit }: { title: string; onExit: () => void }) {
  return (
    <div className="mx-auto max-w-xl">
      <button
        type="button"
        onClick={onExit}
        className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-fg"
      >
        <ArrowLeft className="size-3.5" /> Back to practice
      </button>
      <div className="mt-6 rounded-4xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
        <p className="text-4xl">🌤️</p>
        <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
          Nothing to review
        </h2>
        <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-muted">
          {title} has no cards right now. Try a new lesson or pick another source
          from the practice page.
        </p>
        <button type="button" onClick={onExit} className="btn btn-primary mt-6">
          Choose another session
        </button>
      </div>
    </div>
  );
}
