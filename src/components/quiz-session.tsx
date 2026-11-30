"use client";

import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Flame,
  RotateCcw,
  Trophy,
  XCircle,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Confetti } from "@/components/confetti";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar, ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { SpeakButton } from "@/components/speak-button";
import type { Language, Vocab } from "@/lib/content";
import { buildQuiz } from "@/lib/exercises";
import { normalizeAnswer } from "@/lib/utils";
import { cn } from "@/lib/utils";

export function QuizSession({
  language,
  items,
  title,
  onExit,
}: {
  language: Language;
  items: Vocab[];
  title: string;
  onExit: () => void;
}) {
  const { rateCard, awardXp } = useProgress();
  const [seed, setSeed] = useState(0);
  const questions = useMemo(
    () => buildQuiz(language, items, `${language.code}:${seed}`, 10),
    [language, items, seed]
  );
  const [index, setIndex] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [locked, setLocked] = useState(false);
  const [score, setScore] = useState(0);
  const [results, setResults] = useState<{ vocabId: string; correct: boolean }[]>([]);
  const [finished, setFinished] = useState(false);

  const question = questions[index];
  const vocab = question
    ? items.find((item) => item.id === question.vocabId)
    : undefined;
  const total = questions.length;
  const currentCorrect =
    locked && selected
      ? normalizeAnswer(selected) === normalizeAnswer(question.answer)
      : false;

  function choose(option: string) {
    if (locked || !question) return;
    const correct =
      normalizeAnswer(option) === normalizeAnswer(question.answer);
    setSelected(option);
    setLocked(true);
    rateCard(language.code, question.vocabId, correct);
    if (correct) {
      setScore((value) => value + 1);
      awardXp(5);
    }
    setResults((previous) => [
      ...previous,
      { vocabId: question.vocabId, correct },
    ]);
  }

  function next() {
    if (index + 1 >= total) {
      setFinished(true);
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    setIndex((value) => value + 1);
    setSelected(null);
    setLocked(false);
  }

  function restart() {
    setSeed((value) => value + 1);
    setIndex(0);
    setSelected(null);
    setLocked(false);
    setScore(0);
    setResults([]);
    setFinished(false);
  }

  if (finished) {
    const accuracy = total ? Math.round((score / total) * 100) : 0;
    const missed = results
      .filter((result) => !result.correct)
      .map((result) => items.find((item) => item.id === result.vocabId))
      .filter((item): item is Vocab => Boolean(item));

    return (
      <div className="relative mx-auto max-w-xl">
        {accuracy >= 60 && <Confetti count={accuracy === 100 ? 50 : 26} />}
        <button
          type="button"
          onClick={onExit}
          className="inline-flex items-center gap-1.5 text-xs text-muted transition hover:text-fg"
        >
          <ArrowLeft className="size-3.5" /> Back to practice
        </button>
        <div className="reveal mt-6 rounded-4xl border border-line bg-surface p-7 text-center">
          <span className="mx-auto grid size-14 place-items-center rounded-2xl bg-brand text-brand-ink">
            <Trophy className="size-6" />
          </span>
          <p className="mt-5 text-[11px] font-semibold uppercase tracking-[0.2em] text-brand">
            Quiz complete
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight">
            {accuracy >= 80
              ? "Sharp as a tack."
              : accuracy >= 50
                ? "Solid effort."
                : "Now you know what to review."}
          </h1>
          <p className="mt-2 text-sm text-muted">{title}</p>

          <div className="mt-6 flex items-center justify-center gap-7">
            <ProgressRing value={accuracy} size={100} stroke={8} color={language.accent.to}>
              <span className="text-center">
                <span className="block font-display text-2xl font-semibold leading-none">
                  {score}/{total}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-faint">
                  correct
                </span>
              </span>
            </ProgressRing>
            <div className="text-left">
              <p className="font-display text-2xl font-semibold text-brand">+{score * 5} XP</p>
              <p className="text-xs text-faint">accuracy {accuracy}%</p>
              <p className="mt-1 flex items-center gap-1 text-[11px] text-muted">
                <Flame className="size-3.5 text-brand" /> streak updated
              </p>
            </div>
          </div>

          {missed.length > 0 && (
            <ul className="mt-6 divide-y divide-line rounded-2xl border border-line bg-surface-2/40 px-4 text-left">
              {missed.map((item) => (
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
          )}

          <div className="mt-7 flex flex-col gap-2 sm:flex-row">
            <button type="button" onClick={restart} className="btn btn-ghost flex-1">
              <RotateCcw className="size-4" /> New quiz
            </button>
            <Link href="/learn" className="btn btn-primary flex-1">
              Back to learning <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="mx-auto max-w-xl rounded-4xl border border-dashed border-line p-10 text-center text-sm text-muted">
        Not enough vocabulary for a quiz yet.
        <button type="button" onClick={onExit} className="btn btn-ghost mt-4 w-full">
          Go back
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-xl">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onExit}
          className="icon-btn size-9"
          aria-label="Exit quiz"
        >
          <ArrowLeft className="size-4" />
        </button>
        <div className="flex-1">
          <ProgressBar value={(index / total) * 100} color={language.accent.to} />
        </div>
        <span className="text-[11px] font-medium text-muted">
          {index + 1} / {total}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <LanguageMark language={language} size="sm" className="!size-7 !rounded-lg !text-[10px]" />
          <span className="text-sm font-medium">{language.name} quiz</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-full bg-surface-2 px-2.5 py-1 text-[11px] font-semibold text-brand">
          <Flame className="size-3.5" /> {score} correct
        </span>
      </div>

      <div className="mt-7 flex flex-col items-center text-center">
        <span className="chip !bg-surface-2">
          {question.direction === "t2e"
            ? "What does this mean?"
            : "Pick the translation"}
        </span>
        <p
          className={cn(
            "mt-4 font-display font-medium leading-tight tracking-tight",
            question.direction === "t2e"
              ? "text-4xl sm:text-5xl"
              : "text-3xl sm:text-4xl"
          )}
          dir={question.direction === "t2e" ? language.script.direction : undefined}
        >
          {question.prompt}
        </p>
        {question.promptRoman && (
          <p className="mt-2 text-sm text-muted">{question.promptRoman}</p>
        )}
        {question.audioText && (
          <SpeakButton
            text={question.audioText}
            locale={language.ttsLocale}
            variant="pill"
            className="mt-4"
            label="Listen"
          />
        )}
      </div>

      <div className="mt-7 grid gap-2.5 sm:grid-cols-2">
        {question.options.map((option, optionIndex) => {
          const isSelected = selected === option;
          const isCorrectOption =
            locked && normalizeAnswer(option) === normalizeAnswer(question.answer);
          const isWrong = locked && isSelected && !isCorrectOption;
          return (
            <button
              key={`${option}-${optionIndex}`}
              type="button"
              onClick={() => choose(option)}
              disabled={locked}
              className={cn(
                "flex min-h-[64px] items-center gap-3 rounded-2xl border p-4 text-left text-sm font-medium transition",
                !locked && "border-line bg-surface hover:border-line-strong hover:bg-surface-2",
                isCorrectOption && "border-good/60 bg-good/[0.08]",
                isWrong && "border-bad/60 bg-bad/[0.08] shake",
                locked && !isCorrectOption && !isWrong && "opacity-45"
              )}
            >
              <span
                className={cn(
                  "grid size-6 shrink-0 place-items-center rounded-md border text-[10px] font-semibold",
                  isCorrectOption
                    ? "border-good bg-good text-[#04120b]"
                    : isWrong
                      ? "border-bad bg-bad text-[#1a0505]"
                      : "border-line text-faint"
                )}
              >
                {isCorrectOption ? (
                  <CheckCircle2 className="size-3.5" />
                ) : isWrong ? (
                  <XCircle className="size-3.5" />
                ) : (
                  optionIndex + 1
                )}
              </span>
              <span className="min-w-0">
                <span className="block leading-snug">{option}</span>
                {question.optionRomans?.[option] && (
                  <span className="mt-0.5 block text-[11px] font-normal text-faint">
                    {question.optionRomans[option]}
                  </span>
                )}
              </span>
            </button>
          );
        })}
      </div>

      {locked ? (
        <div className="mt-4 rounded-2xl border border-line bg-surface p-4">
          <p
            className={cn(
              "flex items-center gap-1.5 text-sm font-semibold",
              currentCorrect ? "text-good" : "text-bad"
            )}
          >
            {currentCorrect ? (
              <CheckCircle2 className="size-4" />
            ) : (
              <XCircle className="size-4" />
            )}
            {currentCorrect ? "Correct" : "Not quite"}
          </p>
          <p className="mt-1 text-xs text-muted">
            {vocab?.target}
            {vocab?.roman ? ` · ${vocab.roman}` : ""} — {vocab?.english}
          </p>
          <button
            type="button"
            onClick={next}
            className="btn btn-primary mt-3 h-11 w-full"
          >
            {index + 1 >= total ? "See results" : "Next question"}
            <ArrowRight className="size-4" />
          </button>
        </div>
      ) : (
        <p className="mt-4 text-center text-[11px] text-faint">
          Pick an answer — feedback is instant.
        </p>
      )}
    </div>
  );
}
