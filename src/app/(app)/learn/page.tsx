"use client";

import {
  ArrowRight,
  BookOpen,
  ChevronRight,
  Flame,
  Layers3,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar, ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import {
  ACHIEVEMENT_LIST,
  languageStats,
  totalStats,
  xpToday,
} from "@/lib/progress";
import { getLanguage, getLesson, languages, LEVELS, lessonLevel } from "@/lib/content";
import {
  addDays,
  cn,
  greeting,
  levelInfo,
  todayKey,
} from "@/lib/utils";

export default function LearnPage() {
  const { progress, hydrated } = useProgress();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const stats = totalStats(progress);
  const todayXp = xpToday(progress);
  const goalPercent = progress.goal > 0 ? (todayXp / progress.goal) * 100 : 0;
  const level = levelInfo(progress.xp);
  const studiedToday = progress.streak.last === todayKey();

  const lastLanguage = progress.lastLesson
    ? getLanguage(progress.lastLesson.lang)
    : undefined;
  const lastLesson = progress.lastLesson
    ? getLesson(progress.lastLesson.lang, progress.lastLesson.lessonId)
    : undefined;
  const continueLanguage = lastLanguage ?? languages[0];
  const continueLesson = lastLesson ?? continueLanguage.lessons[0];
  const continueStats = languageStats(progress, continueLanguage.code);
  const nextLesson = continueLanguage.lessons.find(
    (lesson) => !progress.languages[continueLanguage.code]?.lessons?.[lesson.id]
  );
  const suggestedLesson = lastLesson ? nextLesson ?? continueLesson : continueLesson;

  const week = Array.from({ length: 7 }, (_, index) => {
    const date = addDays(todayKey(), index - 6);
    const xp = progress.history[date] ?? 0;
    return {
      date,
      xp,
      day: new Date(`${date}T12:00:00`).toLocaleDateString(undefined, {
        weekday: "narrow",
      }),
      today: date === todayKey(),
    };
  });
  const maxWeekXp = Math.max(progress.goal, ...week.map((day) => day.xp), 1);

  return (
    <div className="space-y-6 sm:space-y-7">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">
            {mounted
              ? new Date().toLocaleDateString(undefined, {
                  weekday: "long",
                  month: "long",
                  day: "numeric",
                })
              : "Today"}
          </p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            {mounted ? greeting(progress.name) : "Welcome back"}
          </h1>
          <p className="mt-1.5 text-sm text-muted">
            Ready for one small win?{" "}
            {stats.due > 0
              ? `${stats.due} ${stats.due === 1 ? "word is" : "words are"} due for review.`
              : "Your review queue is clear."}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="chip">
            <Sparkles className="size-3.5 text-brand" />
            Level {level.level} · {level.title}
          </span>
          <Link href="/practice" className="btn btn-ghost h-10 px-4 text-xs">
            <Layers3 className="size-4" />
            Review
          </Link>
        </div>
      </header>

      <div className="grid gap-4 lg:grid-cols-3">
        {/* Continue card */}
        <section className="relative overflow-hidden rounded-4xl border border-line bg-surface p-6 sm:p-7 lg:col-span-2">
          <div
            className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full opacity-[0.14] blur-3xl"
            style={{ background: continueLanguage.accent.to }}
          />
          <div className="relative flex h-full flex-col">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="label">
                  {lastLesson ? "Pick up where you left off" : "Start here"}
                </p>
                <h2 className="mt-3 font-display text-2xl font-semibold tracking-tight sm:text-3xl">
                  {suggestedLesson.title}
                </h2>
                <p className="mt-1.5 text-sm text-muted">
                  {continueLanguage.name} ·{" "}
                  {LEVELS[lessonLevel(suggestedLesson)].code} ·{" "}
                  {suggestedLesson.description}
                </p>
              </div>
              <LanguageMark language={continueLanguage} size="lg" />
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-muted">
              <span>{continueStats.lessonsDone} of {continueStats.lessonsTotal} lessons done</span>
              <span className="hidden size-1 rounded-full bg-faint sm:block" />
              <span>{continueStats.seen} of {continueStats.vocabulary} words met</span>
              <span className="hidden size-1 rounded-full bg-faint sm:block" />
              <span className="inline-flex items-center gap-1">
                <Flame className="size-3.5 text-brand" />
                {progress.streak.count} day streak
              </span>
            </div>
            <div className="mt-3">
              <ProgressBar
                value={hydrated ? (continueStats.seen / Math.max(1, continueStats.vocabulary)) * 100 : 0}
                color={continueLanguage.accent.to}
              />
            </div>

            <div className="mt-auto flex flex-wrap items-center gap-3 pt-7">
              <Link
                href={`/lesson/${continueLanguage.code}/${suggestedLesson.id}`}
                className="btn btn-primary h-12 px-6"
              >
                Continue lesson <ArrowRight className="size-4" />
              </Link>
              <Link
                href={`/languages/${continueLanguage.code}`}
                className="btn btn-ghost h-12 px-5"
              >
                View course
              </Link>
            </div>
          </div>
        </section>

        {/* Today card */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <p className="label">Today&apos;s goal</p>
            <Target className="size-4 text-faint" />
          </div>
          <div className="mt-4 flex items-center gap-4">
            <ProgressRing value={goalPercent} size={86} stroke={7}>
              <span className="text-center">
                <span className="block font-display text-lg font-semibold leading-none">
                  {todayXp}
                </span>
                <span className="text-[10px] text-faint">/ {progress.goal} XP</span>
              </span>
            </ProgressRing>
            <div className="min-w-0">
              <p className="text-sm font-semibold">
                {goalPercent >= 100
                  ? "Goal smashed 🎉"
                  : studiedToday
                    ? "Keep it going"
                    : "A fresh start"}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-muted">
                {goalPercent >= 100
                  ? "Anything else today is a bonus."
                  : `Earn ${Math.max(0, progress.goal - todayXp)} more XP to hit today's goal.`}
              </p>
              <div className="mt-2.5 inline-flex items-center gap-1.5 rounded-full bg-surface-2 px-2.5 py-1 text-[11px] text-muted">
                <Flame className="size-3.5 text-brand" />
                {progress.streak.count} day streak · best {progress.streak.best}
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-end justify-between gap-1.5">
            {week.map((day) => (
              <div key={day.date} className="flex flex-1 flex-col items-center gap-1.5">
                <div className="flex h-12 w-full items-end rounded-md bg-surface-2/60 p-0.5">
                  <div
                    className={cn(
                      "w-full rounded-[3px] transition-all duration-700",
                      day.today ? "bg-brand" : day.xp > 0 ? "bg-brand/55" : "bg-surface-3"
                    )}
                    style={{
                      height: `${Math.max(6, Math.min(100, (day.xp / maxWeekXp) * 100))}%`,
                    }}
                  />
                </div>
                <span
                  className={cn(
                    "text-[10px]",
                    day.today ? "font-semibold text-brand" : "text-faint"
                  )}
                >
                  {day.day}
                </span>
              </div>
            ))}
          </div>
          <p className="mt-2 text-center text-[11px] text-faint">Last 7 days</p>
        </section>
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.55fr_1fr]">
        {/* Language progress */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="label">Your languages</p>
              <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
                {stats.wordsSeen} words met
              </h2>
            </div>
            <Link
              href="/languages"
              className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-fg"
            >
              All languages <ChevronRight className="size-3.5" />
            </Link>
          </div>

          <div className="mt-5 space-y-1">
            {languages.map((language) => {
              const languageStat = languageStats(progress, language.code);
              return (
                <Link
                  key={language.code}
                  href={`/languages/${language.code}`}
                  className="group flex items-center gap-3.5 rounded-2xl px-2 py-3 transition hover:bg-surface-2"
                >
                  <LanguageMark language={language} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="truncate text-sm font-medium">
                        {language.name}
                        {language.nativeName !== language.name && (
                          <span className="ml-2 hidden text-xs font-normal text-faint sm:inline">
                            {language.nativeName}
                          </span>
                        )}
                      </p>
                      <span className="shrink-0 text-[11px] text-faint">
                        {languageStat.lessonsDone}/{languageStat.lessonsTotal} lessons
                      </span>
                    </div>
                    <div className="mt-2">
                      <ProgressBar
                        value={hydrated ? languageStat.lessonPercent : 0}
                        color={language.accent.to}
                        className="h-1"
                      />
                    </div>
                  </div>
                  {languageStat.due > 0 && (
                    <span className="shrink-0 rounded-full bg-brand/15 px-2 py-0.5 text-[10px] font-semibold text-brand">
                      {languageStat.due} due
                    </span>
                  )}
                  <ChevronRight className="size-4 shrink-0 text-faint transition group-hover:translate-x-0.5 group-hover:text-muted" />
                </Link>
              );
            })}
          </div>
        </section>

        {/* Review + words */}
        <div className="space-y-4">
          <section className="relative overflow-hidden rounded-4xl border border-line bg-surface p-6">
            <div className="pointer-events-none absolute -right-12 -top-16 size-48 rounded-full bg-brand/10 blur-2xl" />
            <div className="relative">
              <span className="grid size-10 place-items-center rounded-2xl bg-brand text-brand-ink">
                <Layers3 className="size-[18px]" />
              </span>
              <h2 className="mt-4 font-display text-xl font-semibold tracking-tight">
                {stats.due > 0 ? `${stats.due} cards due` : "All caught up"}
              </h2>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {stats.due > 0
                  ? "A five-minute review is enough to keep everything fresh."
                  : "Nothing to review right now. Practise any language to get ahead."}
              </p>
              <Link href="/practice" className="btn btn-dark mt-5 w-full">
                {stats.due > 0 ? "Start review" : "Practise anyway"}
                <ArrowRight className="size-4" />
              </Link>
            </div>
          </section>

          <section className="grid grid-cols-2 gap-3">
            <div className="rounded-3xl border border-line bg-surface p-4">
              <BookOpen className="size-4 text-faint" />
              <p className="mt-4 font-display text-2xl font-semibold">
                {stats.wordsSeen}
              </p>
              <p className="text-[11px] text-muted">words met</p>
            </div>
            <div className="rounded-3xl border border-line bg-surface p-4">
              <Trophy className="size-4 text-faint" />
              <p className="mt-4 font-display text-2xl font-semibold">
                {progress.achievements.length}/{ACHIEVEMENT_LIST.length}
              </p>
              <p className="text-[11px] text-muted">achievements</p>
            </div>
          </section>
        </div>
      </div>

      {/* Achievements strip */}
      <section className="rounded-4xl border border-line bg-surface p-6">
        <div className="flex items-center justify-between">
          <div>
            <p className="label">Achievements</p>
            <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
              Small milestones, real momentum
            </h2>
          </div>
          <Link
            href="/profile"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-fg"
          >
            View all <ChevronRight className="size-3.5" />
          </Link>
        </div>
        <div className="hide-scrollbar mt-4 flex gap-2.5 overflow-x-auto pb-1">
          {ACHIEVEMENT_LIST.map((achievement) => {
            const unlocked = progress.achievements.includes(achievement.id);
            return (
              <div
                key={achievement.id}
                className={cn(
                  "flex min-w-[148px] items-center gap-2.5 rounded-2xl border px-3 py-2.5",
                  unlocked
                    ? "border-brand/25 bg-brand/[0.06]"
                    : "border-line bg-surface-2/40 opacity-60"
                )}
              >
                <span className="text-xl">{achievement.icon}</span>
                <div>
                  <p className="text-[11px] font-semibold leading-tight">
                    {achievement.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-faint">
                    {achievement.description}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
