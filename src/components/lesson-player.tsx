"use client";

import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ChevronRight,
  Delete,
  Flame,
  Lightbulb,
  RotateCcw,
  Sparkles,
  Trophy,
  Volume2,
  X,
  XCircle,
  Zap,
} from "lucide-react";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { Confetti } from "@/components/confetti";
import { LanguageMark } from "@/components/language-mark";
import { ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { SpeakButton } from "@/components/speak-button";
import { ThemeToggle } from "@/components/theme-toggle";
import type { Language, Lesson, Vocab } from "@/lib/content";
import { LEVELS, lessonLevel } from "@/lib/content";
import {
  buildLessonExercises,
  isAnswerCorrect,
  type Exercise,
} from "@/lib/exercises";
import { speak } from "@/lib/tts";
import { cn } from "@/lib/utils";

type Result = { vocabId: string; correct: boolean };
type BuildToken = { key: string; text: string };

const KIND_META: Record<
  Exercise["kind"],
  { label: string; color: string }
> = {
  choice: { label: "Choose", color: "text-brand" },
  listen: { label: "Listen", color: "text-listen" },
  type: { label: "Type", color: "text-type" },
  build: { label: "Build", color: "text-build" },
};

export function LessonPlayer({
  language,
  lesson,
}: {
  language: Language;
  lesson: Lesson;
}) {
  const { progress, hydrated, completeLesson } = useProgress();
  const [seed, setSeed] = useState(0);
  const exercises = useMemo(
    () => buildLessonExercises(language, lesson, seed),
    [language, lesson, seed]
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [typed, setTyped] = useState("");
  const [built, setBuilt] = useState<BuildToken[]>([]);
  const [checked, setChecked] = useState(false);
  const [wasCorrect, setWasCorrect] = useState(false);
  const [results, setResults] = useState<Result[]>([]);
  const [finished, setFinished] = useState(false);
  const [saved, setSaved] = useState(false);
  const [showHint, setShowHint] = useState(false);
  const [confirmExit, setConfirmExit] = useState(false);

  const current = exercises[index];
  const vocab = lesson.vocab.find((item) => item.id === current?.vocabId);
  const total = exercises.length;
  const correctCount = results.filter((result) => result.correct).length;
  const progressPercent = total
    ? ((index + (checked ? 1 : 0)) / total) * 100
    : 0;
  const potentialXp = correctCount * 10 + 20 + (correctCount === total ? 15 : 0);
  const bank = useMemo(
    () =>
      (current?.tokens ?? []).map((text, tokenIndex) => ({
        key: `${tokenIndex}-${text}`,
        text,
      })),
    [current?.tokens]
  );
  const response =
    current?.kind === "choice" || current?.kind === "listen"
      ? selected ?? ""
      : current?.kind === "type"
        ? typed
        : built.map((token) => token.text).join(" ");
  const canCheck = response.trim().length > 0;

  const resetAnswer = useCallback(() => {
    setSelected(null);
    setTyped("");
    setBuilt([]);
    setChecked(false);
    setWasCorrect(false);
    setShowHint(false);
  }, []);

  const check = useCallback(() => {
    if (!current || checked || !response.trim()) return;
    const correct = isAnswerCorrect(current, response);
    setChecked(true);
    setWasCorrect(correct);
    setResults((previous) => [
      ...previous,
      { vocabId: current.vocabId, correct },
    ]);
  }, [checked, current, response]);

  const finish = useCallback(() => {
    if (saved) return;
    const finalCorrect = results.filter((result) => result.correct).length;
    const xp =
      finalCorrect * 10 + 20 + (finalCorrect === total && total > 0 ? 15 : 0);
    completeLesson({
      lang: language.code,
      lessonId: lesson.id,
      correct: finalCorrect,
      total,
      xp,
      results,
    });
    setSaved(true);
    setFinished(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [completeLesson, language.code, lesson.id, results, saved, total]);

  const next = useCallback(() => {
    if (index + 1 >= total) {
      finish();
      return;
    }
    resetAnswer();
    setIndex((value) => value + 1);
  }, [finish, index, resetAnswer, total]);

  const retry = useCallback(() => {
    setSeed((value) => value + 1);
    setIndex(0);
    setResults([]);
    setFinished(false);
    setSaved(false);
    resetAnswer();
  }, [resetAnswer]);

  // Autoplay listening exercises.
  useEffect(() => {
    if (!hydrated || finished || !current) return;
    if (!progress.settings.autoplay || !progress.settings.sound) return;
    if (current.kind === "listen" && current.audioText) {
      const timer = window.setTimeout(() => {
        speak(current.audioText as string, language.ttsLocale);
      }, 350);
      return () => window.clearTimeout(timer);
    }
  }, [
    hydrated,
    finished,
    current,
    progress.settings.autoplay,
    progress.settings.sound,
    language.ttsLocale,
  ]);

  // Keyboard shortcuts.
  useEffect(() => {
    if (finished) return;
    function onKey(event: KeyboardEvent) {
      const target = event.target as HTMLElement;
      if (["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (checked) {
        if (event.key === "Enter") {
          event.preventDefault();
          next();
        }
        return;
      }
      if (
        (current?.kind === "choice" || current?.kind === "listen") &&
        current.options
      ) {
        const number = Number(event.key);
        if (number >= 1 && number <= current.options.length) {
          setSelected(current.options[number - 1]);
        }
        if (event.key === "Enter" && response.trim()) {
          event.preventDefault();
          check();
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [checked, current, finished, next, response, check]);

  if (!current) {
    return null;
  }

  const lessonPosition =
    language.lessons.findIndex((item) => item.id === lesson.id) + 1;
  const nextLesson = language.lessons[lessonPosition];

  if (finished) {
    return (
      <CompletionScreen
        language={language}
        lesson={lesson}
        results={results}
        xp={potentialXp}
        correctCount={correctCount}
        total={total}
        nextLesson={nextLesson}
        onRetry={retry}
      />
    );
  }

  const kindMeta = KIND_META[current.kind];
  const promptChip = language.mode === "vocabulary" ? "meaning" : "in English";
  const showRoman =
    Boolean(vocab?.roman) &&
    (current.kind === "choice" ||
      current.kind === "listen" ||
      checked ||
      showHint);

  return (
    <div className="relative flex min-h-dvh flex-col">
      <div
        className="pointer-events-none fixed inset-x-0 top-0 h-72 opacity-[0.08] blur-3xl"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${language.accent.to}, transparent 70%)`,
        }}
      />

      <header className="sticky top-0 z-40 border-b border-line bg-bg/85 backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-full max-w-3xl items-center gap-3 px-4 sm:gap-4">
          <button
            type="button"
            onClick={() => setConfirmExit(true)}
            className="icon-btn size-9"
            aria-label="Exit lesson"
          >
            <X className="size-4" />
          </button>
          <div className="flex-1">
            <div
              className="h-2 overflow-hidden rounded-full bg-surface-3"
              role="progressbar"
              aria-valuenow={Math.round(progressPercent)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Lesson progress"
            >
              <div
                className="h-full rounded-full bg-brand transition-all duration-500"
                style={{ width: `${Math.max(3, progressPercent)}%` }}
              />
            </div>
          </div>
          <ThemeToggle className="size-9" />
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-semibold text-brand">
            <Zap className="size-3.5" />
            {potentialXp} XP
          </span>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 pb-36 pt-7 sm:pt-10">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-2 text-[11px] font-semibold uppercase tracking-[0.14em]">
            <span className={kindMeta.color}>{kindMeta.label}</span>
            <span className="size-1 rounded-full bg-faint" />
            <span className="text-faint">
              {index + 1} of {total}
            </span>
          </span>
          <span className="inline-flex items-center gap-1.5 text-[11px] text-faint">
            <LanguageMark language={language} size="sm" className="!size-5 !rounded-md !text-[9px]" />
            {language.name} · Lesson {lessonPosition} ·{" "}
            {LEVELS[lessonLevel(lesson)].code}
          </span>
        </div>

        <h1 className="mt-4 font-display text-xl font-semibold tracking-tight sm:text-2xl">
          {current.instruction}
        </h1>
        {current.kind === "listen" && language.ttsFallback && (
          <p className="mt-1.5 text-[11px] leading-relaxed text-warn/80">
            {language.ttsFallback}
          </p>
        )}

        <div className="mt-6 flex-1">
          {(current.kind === "choice" || current.kind === "listen") &&
            current.direction === "t2e" &&
            current.kind === "choice" && (
              <div className="flex flex-col items-center pb-2 pt-4 text-center">
                <LanguageMark
                  language={language}
                  size="sm"
                  className="!size-8 !rounded-lg !text-[10px]"
                />
                <p
                  className="mt-4 font-display text-[2.7rem] font-medium leading-tight tracking-tight sm:text-5xl"
                  dir={language.script.direction}
                >
                  {current.prompt}
                </p>
                {showRoman && vocab?.roman && (
                  <p className="mt-2 text-sm text-muted">{vocab.roman}</p>
                )}
                <div className="mt-5 flex items-center gap-2">
                  {current.audioText && (
                    <SpeakButton
                      text={current.audioText}
                      locale={language.ttsLocale}
                      variant="pill"
                      label="Listen"
                    />
                  )}
                  {vocab?.note && (
                    <span className="chip !bg-surface-2 !text-[10px]">
                      {vocab.note}
                    </span>
                  )}
                </div>
              </div>
            )}

          {current.kind === "choice" && current.direction === "e2t" && (
            <div className="flex flex-col items-center pb-2 pt-4 text-center">
              <span className="chip !bg-surface-2">{promptChip}</span>
              <p className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                {current.prompt}
              </p>
              <p className="mt-2 text-xs text-muted">
                Choose the {language.name} phrase
              </p>
            </div>
          )}

          {current.kind === "listen" && (
            <ListenPrompt
              text={current.audioText ?? ""}
              locale={language.ttsLocale}
            />
          )}

          {current.kind === "type" && (
            <div>
              <div className="flex flex-col items-center pb-2 pt-3 text-center">
                <span className="chip !bg-surface-2">{promptChip}</span>
                <p className="mt-4 font-display text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                  {current.prompt}
                </p>
              </div>
              <form
                onSubmit={(event) => {
                  event.preventDefault();
                  if (checked) next();
                  else check();
                }}
                className="mx-auto mt-8 max-w-md"
              >
                <input
                  value={typed}
                  onChange={(event) => setTyped(event.target.value)}
                  disabled={checked}
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  dir={language.script.direction}
                  className={cn(
                    "input h-14 text-center text-lg font-medium",
                    checked &&
                      (wasCorrect
                        ? "!border-good/50 !bg-good/[0.06]"
                        : "!border-bad/50 !bg-bad/[0.06]")
                  )}
                  placeholder={`Type in ${language.name}…`}
                  aria-label={`Type the ${language.name} translation`}
                />
                <div className="mt-3 flex items-center justify-between gap-2">
                  <p className="text-[11px] text-faint">
                    {vocab?.roman
                      ? "Romanization is accepted."
                      : "Accents are optional."}
                  </p>
                  {!checked && (current.hint || current.answer) && (
                    <button
                      type="button"
                      onClick={() => setShowHint(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-muted transition hover:text-fg"
                    >
                      <Lightbulb className="size-3.5" /> Need a hint?
                    </button>
                  )}
                </div>
                {showHint && !checked && (
                  <p className="mt-2 rounded-xl border border-line bg-surface-2 px-3 py-2 text-center text-xs text-muted">
                    {current.hint ?? `Starts with “${current.answer.slice(0, 1)}”`}
                  </p>
                )}
                <button type="submit" className="sr-only">
                  Check answer
                </button>
              </form>
            </div>
          )}

          {current.kind === "build" && (
            <div>
              <div className="flex flex-col items-center pb-1 pt-3 text-center">
                <span className="chip !bg-surface-2">{promptChip}</span>
                <p className="mt-4 font-display text-2xl font-medium leading-tight tracking-tight sm:text-3xl">
                  {current.prompt}
                </p>
              </div>

              <div
                className={cn(
                  "mx-auto mt-7 flex min-h-[84px] max-w-xl flex-wrap content-start items-start gap-2 rounded-2xl border-2 border-dashed p-3 transition sm:p-4",
                  checked
                    ? wasCorrect
                      ? "border-good/40 bg-good/[0.04]"
                      : "border-bad/40 bg-bad/[0.04]"
                    : "border-line-strong bg-surface/40"
                )}
              >
                {built.length === 0 && (
                  <span className="px-2 py-2 text-xs text-faint">
                    Tap the words below in order…
                  </span>
                )}
                {built.map((token) => (
                  <button
                    key={token.key}
                    type="button"
                    disabled={checked}
                    onClick={() =>
                      setBuilt((currentTokens) =>
                        currentTokens.filter((item) => item.key !== token.key)
                      )
                    }
                    className="rounded-xl border border-line-strong bg-surface-2 px-3.5 py-2 text-sm font-medium shadow-sm transition hover:border-bad/40 hover:text-bad disabled:pointer-events-none"
                  >
                    {token.text}
                  </button>
                ))}
                {built.length > 0 && !checked && (
                  <button
                    type="button"
                    onClick={() => setBuilt([])}
                    className="ml-auto inline-flex items-center gap-1 self-end px-2 py-1 text-[11px] text-faint transition hover:text-fg"
                  >
                    <Delete className="size-3.5" /> Clear
                  </button>
                )}
              </div>

              <div className="mx-auto mt-5 flex max-w-xl flex-wrap justify-center gap-2">
                {bank
                  .filter(
                    (token) =>
                      !built.some((selectedToken) => selectedToken.key === token.key)
                  )
                  .map((token) => (
                    <button
                      key={token.key}
                      type="button"
                      disabled={checked}
                      onClick={() => setBuilt((currentTokens) => [...currentTokens, token])}
                      className="rounded-xl border border-line bg-surface px-4 py-2.5 text-sm font-medium transition hover:border-line-strong hover:bg-surface-2 active:scale-95 disabled:pointer-events-none disabled:opacity-40"
                    >
                      {token.text}
                    </button>
                  ))}
              </div>
            </div>
          )}

          {(current.kind === "choice" || current.kind === "listen") &&
            current.options && (
              <div className="mx-auto mt-8 grid max-w-2xl gap-2.5 sm:grid-cols-2">
                {current.options.map((option, optionIndex) => {
                  const isSelected = selected === option;
                  const isCorrectOption =
                    checked && isAnswerCorrect(current, option);
                  const isWrongSelected = checked && isSelected && !wasCorrect;
                  return (
                    <button
                      key={`${option}-${optionIndex}`}
                      type="button"
                      disabled={checked}
                      onClick={() => setSelected(option)}
                      className={cn(
                        "group relative flex min-h-[72px] items-center gap-3 rounded-2xl border p-4 text-left transition duration-200",
                        !checked &&
                          (isSelected
                            ? "border-brand bg-brand/[0.07]"
                            : "border-line bg-surface hover:border-line-strong hover:bg-surface-2"),
                        isCorrectOption && "border-good/60 bg-good/[0.08]",
                        isWrongSelected && "border-bad/60 bg-bad/[0.08] shake",
                        checked && !isCorrectOption && !isWrongSelected && "opacity-50"
                      )}
                      aria-pressed={isSelected}
                    >
                      <span
                        className={cn(
                          "grid size-6 shrink-0 place-items-center rounded-md border text-[10px] font-semibold",
                          isSelected && !checked
                            ? "border-brand bg-brand text-brand-ink"
                            : "border-line text-faint",
                          isCorrectOption && "border-good bg-good text-[#04120b]",
                          isWrongSelected && "border-bad bg-bad text-[#1a0505]"
                        )}
                      >
                        {isCorrectOption ? (
                          <Check className="size-3.5" />
                        ) : isWrongSelected ? (
                          <X className="size-3.5" />
                        ) : (
                          optionIndex + 1
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block text-sm font-medium leading-snug">
                          {option}
                        </span>
                        {current.optionRomans?.[option] && (
                          <span className="mt-0.5 block text-[11px] text-faint">
                            {current.optionRomans[option]}
                          </span>
                        )}
                      </span>
                      {current.kind === "listen" && (
                        <span
                          role="button"
                          tabIndex={0}
                          onClick={(event) => {
                            event.stopPropagation();
                            speak(option, language.ttsLocale);
                          }}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === " ") {
                              event.stopPropagation();
                              speak(option, language.ttsLocale);
                            }
                          }}
                          className="ml-auto grid size-8 shrink-0 place-items-center rounded-full text-faint transition hover:bg-surface-2 hover:text-fg"
                          aria-label={`Hear ${option}`}
                        >
                          <Volume2 className="size-4" />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
        </div>

        <p className="mt-6 hidden text-center text-[11px] text-faint sm:block">
          Press <kbd className="kbd">1</kbd>–
          <kbd className="kbd">4</kbd> to choose,{" "}
          <kbd className="kbd">Enter</kbd> to continue
        </p>
      </main>

      <footer className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[max(0.75rem,env(safe-area-inset-bottom))] pt-3 backdrop-blur-xl">
        <div className="mx-auto w-full max-w-3xl px-4">
          {checked ? (
            <div className="fade-in">
              <div className="flex items-start gap-3">
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-full",
                    wasCorrect ? "bg-good/15 text-good" : "bg-bad/15 text-bad"
                  )}
                >
                  {wasCorrect ? (
                    <CheckCircle2 className="size-5" />
                  ) : (
                    <XCircle className="size-5" />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p
                    className={cn(
                      "text-sm font-semibold",
                      wasCorrect ? "text-good" : "text-bad"
                    )}
                    role="status"
                    aria-live="polite"
                  >
                    {wasCorrect
                      ? ["Correct!", "Nicely done", "Exactly right", "Muy bien", "Perfect"][
                          index % 5
                        ]
                      : "Not quite"}
                  </p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    {wasCorrect ? (
                      <>
                        {vocab?.target}
                        {vocab?.roman ? ` · ${vocab.roman}` : ""} — {vocab?.english}
                      </>
                    ) : (
                      <>
                        Answer:{" "}
                        <span className="font-medium text-fg">{vocab?.target}</span>
                        {vocab?.roman ? ` (${vocab.roman})` : ""} — {vocab?.english}
                      </>
                    )}
                  </p>
                  {vocab?.note && !wasCorrect && (
                    <p className="mt-1 text-[11px] text-faint">{vocab.note}</p>
                  )}
                </div>
              </div>
              <button
                type="button"
                onClick={next}
                className={cn(
                  "btn mt-3 h-12 w-full",
                  wasCorrect ? "btn-primary" : "btn-dark"
                )}
              >
                {index + 1 >= total ? "Finish lesson" : "Continue"}
                <ArrowRight className="size-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3">
              <p className="hidden flex-1 text-[11px] text-faint sm:block">
                {current.kind === "type"
                  ? "Type your answer, then press Enter."
                  : current.kind === "build"
                    ? "Build the phrase from the word bank."
                    : "Choose the best answer."}
              </p>
              <button
                type="button"
                onClick={check}
                disabled={!canCheck}
                className="btn btn-primary h-12 w-full sm:w-auto sm:min-w-[160px]"
              >
                Check
                <Check className="size-4" />
              </button>
            </div>
          )}
        </div>
      </footer>

      {confirmExit && (
        <div className="fixed inset-0 z-[90] grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="pop-in w-full max-w-sm rounded-3xl border border-line-strong bg-surface p-6">
            <h2 className="font-display text-xl font-semibold">Leave this lesson?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Your answers so far won&apos;t be saved. It only takes a few minutes
              to finish.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmExit(false)}
                className="btn btn-primary flex-1"
              >
                Keep learning
              </button>
              <Link
                href={`/languages/${language.code}`}
                className="btn btn-ghost flex-1"
              >
                Leave
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function ListenPrompt({ text, locale }: { text: string; locale: string }) {
  const [playing, setPlaying] = useState(false);

  function play(rate: number) {
    const ok = speak(text, locale, { rate });
    if (ok) {
      setPlaying(true);
      window.setTimeout(() => setPlaying(false), 1100);
    }
  }

  return (
    <div className="flex flex-col items-center pb-2 pt-4 text-center">
      <button
        type="button"
        onClick={() => play(0.9)}
        className="relative grid size-28 place-items-center rounded-full bg-brand text-brand-ink shadow-[0_20px_50px_-18px_rgba(214,244,95,0.7)] transition hover:brightness-105 active:scale-95"
        aria-label="Play audio"
      >
        <span className="absolute inset-0 rounded-full bg-brand/30 blur-xl" />
        {playing ? (
          <span className="relative flex h-8 items-center gap-1">
            {[0, 1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className="sound-bar w-1.5 rounded-full bg-brand-ink"
                style={{
                  height: `${16 + (bar % 3) * 6}px`,
                  animationDelay: `${bar * 0.1}s`,
                }}
              />
            ))}
          </span>
        ) : (
          <Volume2 className="relative size-10" strokeWidth={1.8} />
        )}
      </button>
      <button
        type="button"
        onClick={() => play(0.55)}
        className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-muted transition hover:text-fg"
      >
        <RotateCcw className="size-3.5" /> Play slowly
      </button>
      <p className="mt-6 text-[11px] uppercase tracking-[0.16em] text-faint">
        Tap to hear it again
      </p>
    </div>
  );
}

function CompletionScreen({
  language,
  lesson,
  results,
  xp,
  correctCount,
  total,
  nextLesson,
  onRetry,
}: {
  language: Language;
  lesson: Lesson;
  results: Result[];
  xp: number;
  correctCount: number;
  total: number;
  nextLesson?: Lesson;
  onRetry: () => void;
}) {
  const accuracy = total ? Math.round((correctCount / total) * 100) : 0;
  const perfect = accuracy === 100;
  const mistakes = results
    .filter((result) => !result.correct)
    .map((result) => lesson.vocab.find((item) => item.id === result.vocabId))
    .filter((item): item is Vocab => Boolean(item));

  return (
    <div className="relative flex min-h-dvh flex-col">
      {accuracy >= 70 && <Confetti count={perfect ? 55 : 32} />}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-96 opacity-20 blur-3xl"
        style={{
          background: `radial-gradient(ellipse at 50% 0%, ${language.accent.to}, transparent 70%)`,
        }}
      />
      <header className="relative z-10 border-b border-line bg-bg/70 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-3xl items-center justify-between px-4">
          <Link
            href={`/languages/${language.code}`}
            className="inline-flex items-center gap-1.5 text-sm text-muted transition hover:text-fg"
          >
            <X className="size-4" /> Close
          </Link>
          <span className="inline-flex items-center gap-2 text-xs font-medium text-muted">
            <LanguageMark language={language} size="sm" className="!size-6 !rounded-md !text-[10px]" />
            {language.name}
          </span>
        </div>
      </header>

      <main className="relative z-10 mx-auto w-full max-w-xl flex-1 px-4 pb-16 pt-10 sm:pt-14">
        <div className="reveal text-center">
          <span className="grid size-16 place-items-center rounded-3xl bg-brand text-brand-ink mx-auto shadow-[0_20px_50px_-20px_rgba(214,244,95,0.7)]">
            {perfect ? <Trophy className="size-7" /> : <Sparkles className="size-7" />}
          </span>
          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            {perfect ? "Perfect lesson" : "Lesson complete"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {perfect ? "Flawless. Truly." : "That’s progress."}
          </h1>
          <p className="mt-2 text-sm text-muted">
            {lesson.title} · {language.name}
          </p>
        </div>

        <div className="mt-8 flex flex-col items-center gap-5 rounded-4xl border border-line bg-surface p-6 sm:flex-row sm:items-center">
          <ProgressRing
            value={accuracy}
            size={104}
            stroke={8}
            color={language.accent.to}
          >
            <span className="text-center">
              <span className="block font-display text-2xl font-semibold leading-none">
                {accuracy}%
              </span>
              <span className="text-[9px] uppercase tracking-wider text-faint">
                accuracy
              </span>
            </span>
          </ProgressRing>
          <div className="grid flex-1 grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-xl font-semibold text-brand">+{xp}</p>
              <p className="text-[10px] text-faint">XP</p>
            </div>
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-xl font-semibold">
                {correctCount}/{total}
              </p>
              <p className="text-[10px] text-faint">correct</p>
            </div>
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-xl font-semibold">{total}</p>
              <p className="text-[10px] text-faint">words</p>
            </div>
          </div>
        </div>

        {mistakes.length > 0 && (
          <div className="mt-4 rounded-4xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <p className="text-sm font-semibold">Worth another look</p>
              <span className="text-[11px] text-faint">
                {mistakes.length} {mistakes.length === 1 ? "word" : "words"}
              </span>
            </div>
            <ul className="mt-3 divide-y divide-line">
              {mistakes.map((item) => (
                <li key={item.id} className="flex items-center gap-3 py-2.5">
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{item.target}</p>
                    <p className="truncate text-xs text-muted">
                      {item.roman ? `${item.roman} · ` : ""}
                      {item.english}
                    </p>
                  </div>
                  <SpeakButton text={item.target} locale={language.ttsLocale} />
                </li>
              ))}
            </ul>
          </div>
        )}

        <div className="mt-4 rounded-3xl border border-brand/20 bg-brand/[0.05] px-4 py-3 text-center text-xs text-muted">
          <Flame className="mr-1.5 inline size-3.5 text-brand" />
          Every lesson counts toward your streak. Keep it going tomorrow.
        </div>

        <div className="mt-6 space-y-2.5">
          {nextLesson ? (
            <Link
              href={`/lesson/${language.code}/${nextLesson.id}`}
              className="btn btn-primary h-13 w-full"
            >
              Next: {nextLesson.title}
              <ArrowRight className="size-4" />
            </Link>
          ) : (
            <Link
              href={`/languages/${language.code}`}
              className="btn btn-primary h-13 w-full"
            >
              Course complete — view {language.name}
              <ChevronRight className="size-4" />
            </Link>
          )}
          <div className="flex gap-2.5">
            <button type="button" onClick={onRetry} className="btn btn-ghost h-11 flex-1">
              <RotateCcw className="size-4" /> Try again
            </button>
            <Link
              href={`/languages/${language.code}`}
              className="btn btn-ghost h-11 flex-1"
            >
              <ArrowLeft className="size-4" /> Back to course
            </Link>
          </div>
        </div>

        <p className="mt-6 text-center text-[11px] text-faint">
          Tip: review these words in your phrasebook or come back to the daily
          review tomorrow.
        </p>
      </main>
    </div>
  );
}
