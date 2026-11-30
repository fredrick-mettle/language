"use client";

import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  Layers3,
  Repeat2,
  Sparkles,
  Target,
  Zap,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { FlashcardSession } from "@/components/flashcard-session";
import { LanguageMark } from "@/components/language-mark";
import { useProgress } from "@/components/progress-provider";
import { QuizSession } from "@/components/quiz-session";
import {
  allVocab,
  getLanguage,
  languages,
  type Vocab,
} from "@/lib/content";
import { dueCardKeys } from "@/lib/progress";
import {
  courseStudyCards,
  dueStudyCards,
  favoriteStudyCards,
  seenStudyCards,
  type StudyCard,
} from "@/lib/study";
import { cn, pluralize } from "@/lib/utils";

type Mode = "flashcards" | "quiz";
type Source = "due" | "seen" | "course" | "favorites";

type ActiveSession =
  | { kind: "flashcards"; cards: StudyCard[]; title: string }
  | { kind: "quiz"; languageCode: string; items: Vocab[]; title: string };

const MODES: { id: Mode; label: string; icon: typeof Layers3 }[] = [
  { id: "flashcards", label: "Flashcards", icon: Layers3 },
  { id: "quiz", label: "Quick quiz", icon: Zap },
];

const SOURCES: { id: Source; label: string; help: string }[] = [
  { id: "due", label: "Due now", help: "Cards scheduled by spaced repetition" },
  { id: "seen", label: "Seen words", help: "Everything you've already met" },
  { id: "course", label: "Whole course", help: "Every word in the language" },
  { id: "favorites", label: "Saved", help: "Words you starred in the phrasebook" },
];

export default function PracticePage() {
  const { progress, hydrated } = useProgress();
  const [mode, setMode] = useState<Mode>("flashcards");
  const [lang, setLang] = useState<string>("all");
  const [source, setSource] = useState<Source>("due");
  const [session, setSession] = useState<ActiveSession | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedLang = params.get("lang");
    if (requestedLang && getLanguage(requestedLang)) setLang(requestedLang);
    if (params.get("mode") === "quiz") setMode("quiz");
    const requestedSource = params.get("source");
    if (
      requestedSource === "due" ||
      requestedSource === "seen" ||
      requestedSource === "course" ||
      requestedSource === "favorites"
    ) {
      setSource(requestedSource);
    }
  }, []);

  const dueKeys = hydrated ? dueCardKeys(progress) : [];
  const dueByLanguage = useMemo(() => {
    const map: Record<string, number> = {};
    for (const key of dueKeys) {
      const code = key.split(":")[0];
      map[code] = (map[code] ?? 0) + 1;
    }
    return map;
  }, [dueKeys]);
  const totalDue = dueKeys.length;
  const favoriteCount = progress.favorites.length;

  const lastLang = progress.lastLesson?.lang;
  const quizLanguageCode = lang === "all" ? lastLang ?? "es" : lang;
  const quizLanguage = getLanguage(quizLanguageCode) ?? languages[0];

  function startFlashcards(languageCode: string, cardSource: Source) {
    const cards =
      cardSource === "due"
        ? dueStudyCards(progress, languageCode === "all" ? undefined : languageCode, 20)
        : cardSource === "seen"
          ? seenStudyCards(progress, languageCode === "all" ? undefined : languageCode, 20)
          : cardSource === "favorites"
            ? favoriteStudyCards(progress, languageCode === "all" ? undefined : languageCode, 20)
            : languageCode === "all"
              ? languages
                  .flatMap((language) => courseStudyCards(language.code, 4, true, progress))
                  .slice(0, 20)
              : courseStudyCards(languageCode, 20, true, progress);
    const languageName =
      languageCode === "all"
        ? "All languages"
        : getLanguage(languageCode)?.name ?? "Practice";
    const sourceName =
      cardSource === "due"
        ? "Daily review"
        : cardSource === "seen"
          ? "Seen words"
          : cardSource === "favorites"
            ? "Saved words"
            : "Whole course";
    setSession({ kind: "flashcards", cards, title: `${sourceName} · ${languageName}` });
  }

  function startQuiz() {
    const language = quizLanguage;
    const items =
      source === "seen"
        ? seenStudyCards(progress, language.code, 30).map((card) => card.vocab)
        : source === "due"
          ? dueStudyCards(progress, language.code, 30).map((card) => card.vocab)
          : source === "favorites"
            ? favoriteStudyCards(progress, language.code, 30).map((card) => card.vocab)
            : allVocab(language);
    setSession({
      kind: "quiz",
      languageCode: language.code,
      items: items.length >= 8 ? items : allVocab(language),
      title: `${language.name} quick quiz`,
    });
  }

  function start() {
    if (mode === "quiz") startQuiz();
    else startFlashcards(lang, source);
  }

  if (session?.kind === "flashcards") {
    return (
      <FlashcardSession
        cards={session.cards}
        title={session.title}
        onExit={() => setSession(null)}
      />
    );
  }

  if (session?.kind === "quiz") {
    const language = getLanguage(session.languageCode) ?? languages[0];
    return (
      <QuizSession
        language={language}
        items={session.items}
        title={session.title}
        onExit={() => setSession(null)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="label">Practice</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Little and often wins.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Review what&apos;s due, revisit tricky words, or test yourself with a
            quick quiz. Every answer sharpens your schedule.
          </p>
        </div>
        <div className="flex gap-2">
          <span className="chip">
            <Flame className="size-3.5 text-brand" /> {progress.streak.count} day streak
          </span>
          <span className="chip">
            <Target className="size-3.5" /> {pluralize(totalDue, "card")} due
          </span>
        </div>
      </header>

      {/* Daily review hero */}
      <section className="relative overflow-hidden rounded-4xl border border-line bg-surface p-6 sm:p-8">
        <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-brand/10 blur-3xl" />
        <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-lg">
            <span className="inline-flex items-center gap-2 rounded-full border border-brand/25 bg-brand/[0.07] px-3 py-1 text-[11px] font-semibold text-brand">
              <Repeat2 className="size-3.5" /> Daily review
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {hydrated && totalDue > 0
                ? `${pluralize(totalDue, "word")} ready for another look`
                : "Nothing due right now"}
            </h2>
            <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">
              {hydrated && totalDue > 0
                ? "Spaced repetition brings words back just before they fade. A five-minute session keeps the whole library warm."
                : "Your queue is clear. Start a new lesson or practise ahead of schedule — your streak will thank you."}
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              {totalDue > 0 ? (
                <button
                  type="button"
                  onClick={() => startFlashcards("all", "due")}
                  className="btn btn-primary h-12 px-6"
                >
                  Review {Math.min(totalDue, 20)} cards <ArrowRight className="size-4" />
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => startFlashcards("all", "course")}
                  className="btn btn-primary h-12 px-6"
                >
                  Practise ahead <Sparkles className="size-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMode("quiz");
                  startQuiz();
                }}
                className="btn btn-ghost h-12 px-5"
              >
                <Zap className="size-4" /> 2-minute quiz
              </button>
            </div>
          </div>

          <div className="grid shrink-0 grid-cols-3 gap-3 text-center lg:w-[320px]">
            <div className="rounded-2xl border border-line bg-surface-2/60 px-3 py-4">
              <p className="font-display text-2xl font-semibold text-brand">
                {hydrated ? totalDue : 0}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                due now
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/60 px-3 py-4">
              <p className="font-display text-2xl font-semibold">
                {Object.values(progress.languages).reduce(
                  (sum, entry) =>
                    sum +
                    Object.values(entry.cards).filter((card) => card.seen > 0).length,
                  0
                )}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                words met
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface-2/60 px-3 py-4">
              <p className="font-display text-2xl font-semibold">
                {Object.values(progress.languages).reduce(
                  (sum, entry) =>
                    sum +
                    Object.values(entry.cards).filter((card) => card.box >= 4).length,
                  0
                )}
              </p>
              <p className="mt-1 text-[10px] uppercase tracking-wider text-faint">
                mastered
              </p>
            </div>
          </div>
        </div>

        {hydrated && totalDue > 0 && (
          <div className="relative mt-7 grid gap-2 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-3">
            {languages
              .filter((language) => (dueByLanguage[language.code] ?? 0) > 0)
              .map((language) => (
                <button
                  key={language.code}
                  type="button"
                  onClick={() => startFlashcards(language.code, "due")}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/40 px-3.5 py-2.5 text-left transition hover:border-line-strong hover:bg-surface-2"
                >
                  <LanguageMark
                    language={language}
                    size="sm"
                    className="!size-8 !rounded-lg !text-[10px]"
                  />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{language.name}</p>
                    <p className="text-[10px] text-faint">
                      {dueByLanguage[language.code]} due
                    </p>
                  </div>
                  <ArrowRight className="size-3.5 text-faint" />
                </button>
              ))}
          </div>
        )}
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.45fr_1fr]">
        {/* Session builder */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Build a session</p>
              <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
                Your practice, your way
              </h2>
            </div>
            <Layers3 className="size-5 text-faint" />
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Mode
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {MODES.map((option) => {
                const Icon = option.icon;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setMode(option.id);
                      if (option.id === "quiz" && lang === "all") {
                        setLang(lastLang ?? "es");
                      }
                    }}
                    className={cn(
                      "flex items-center gap-2 rounded-2xl border px-4 py-3 text-sm font-medium transition",
                      mode === option.id
                        ? "border-brand/40 bg-brand/[0.07] text-fg"
                        : "border-line bg-surface-2/40 text-muted hover:border-line-strong"
                    )}
                  >
                    <Icon
                      className={cn(
                        "size-4",
                        mode === option.id ? "text-brand" : "text-faint"
                      )}
                    />
                    {option.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Language
            </p>
            <div className="mt-2 flex flex-wrap gap-1.5">
              {(mode === "flashcards"
                ? [
                    { code: "all", label: "All languages" },
                    ...languages.map((language) => ({
                      code: language.code,
                      label: language.name,
                    })),
                  ]
                : languages.map((language) => ({
                    code: language.code,
                    label: language.name,
                  }))
              ).map((option) => (
                <button
                  key={option.code}
                  type="button"
                  onClick={() => setLang(option.code)}
                  className={cn(
                    "rounded-full border px-3 py-1.5 text-xs font-medium transition",
                    lang === option.code
                      ? "border-brand/40 bg-brand/10 text-brand"
                      : "border-line bg-surface-2/40 text-muted hover:border-line-strong hover:text-fg"
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
            {mode === "quiz" && lang === "all" && (
              <p className="mt-2 text-[11px] text-faint">
                Quizzes use one language at a time. Choose one above.
              </p>
            )}
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Cards
            </p>
            <div className="mt-2 grid gap-1.5 sm:grid-cols-2">
              {SOURCES.map((option) => {
                const count =
                  option.id === "due"
                    ? totalDue
                    : option.id === "favorites"
                      ? favoriteCount
                      : undefined;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => setSource(option.id)}
                    className={cn(
                      "flex items-start gap-2.5 rounded-2xl border px-3.5 py-2.5 text-left transition",
                      source === option.id
                        ? "border-brand/40 bg-brand/[0.05]"
                        : "border-line bg-surface-2/40 hover:border-line-strong"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 grid size-4 shrink-0 place-items-center rounded-full border",
                        source === option.id
                          ? "border-brand bg-brand text-brand-ink"
                          : "border-line-strong"
                      )}
                    >
                      {source === option.id && <CheckCircle2 className="size-3" />}
                    </span>
                    <span className="min-w-0">
                      <span className="block text-xs font-medium">
                        {option.label}
                        {count !== undefined && (
                          <span className="ml-1.5 text-[10px] text-faint">
                            {count}
                          </span>
                        )}
                      </span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-faint">
                        {option.help}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="button"
            onClick={start}
            className="btn btn-primary mt-5 h-12 w-full"
            disabled={!hydrated}
          >
            Start {mode === "quiz" ? "quiz" : "session"}
            <ArrowRight className="size-4" />
          </button>
        </section>

        {/* Explainer */}
        <div className="space-y-4">
          <section className="rounded-4xl border border-line bg-surface p-6">
            <BookOpen className="size-5 text-faint" />
            <h2 className="mt-3 font-display text-lg font-semibold">
              How the schedule works
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-muted">
              Every word lives in a box. Answer well and it moves up, waiting
              longer before it returns. Miss it and it drops back — no judgement,
              just science.
            </p>
            <div className="mt-4 space-y-2.5">
              {[
                { label: "Box 1", value: "Tomorrow", width: "12%" },
                { label: "Box 2", value: "2 days", width: "28%" },
                { label: "Box 3", value: "4 days", width: "48%" },
                { label: "Box 4", value: "1 week", width: "68%" },
                { label: "Box 5", value: "2 weeks", width: "88%" },
              ].map((box) => (
                <div key={box.label} className="flex items-center gap-3">
                  <span className="w-11 text-[10px] text-faint">{box.label}</span>
                  <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-surface-3">
                    <div
                      className="h-full rounded-full bg-brand/70"
                      style={{ width: box.width }}
                    />
                  </div>
                  <span className="w-12 text-right text-[10px] text-muted">
                    {box.value}
                  </span>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-4xl border border-line bg-surface p-6">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-semibold">Saved words</h2>
              <span className="text-xs text-faint">{favoriteCount}</span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-muted">
              Star any phrase in the phrasebook to build your own collection, then
              practise it here.
            </p>
            <button
              type="button"
              onClick={() => startFlashcards("all", "favorites")}
              className="btn btn-ghost mt-4 h-10 w-full text-xs"
              disabled={favoriteCount === 0}
            >
              {favoriteCount === 0 ? "No saved words yet" : "Review saved words"}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
