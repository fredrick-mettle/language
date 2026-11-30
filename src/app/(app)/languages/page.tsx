"use client";

import { ArrowRight, Search, SlidersHorizontal } from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { languages, levelRange } from "@/lib/content";
import { languageStats } from "@/lib/progress";
import { cn, readableAccent } from "@/lib/utils";

const FILTERS = ["All", "Easy", "Moderate", "Challenging"] as const;

export default function LanguagesPage() {
  const { progress, hydrated } = useProgress();
  const [filter, setFilter] = useState<(typeof FILTERS)[number]>("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    return languages.filter((language) => {
      const matchesFilter = filter === "All" || language.difficulty === filter;
      const needle = query.trim().toLowerCase();
      const matchesQuery =
        !needle ||
        language.name.toLowerCase().includes(needle) ||
        language.nativeName.toLowerCase().includes(needle) ||
        language.region.toLowerCase().includes(needle);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query]);

  return (
    <div className="space-y-7">
      <header className="max-w-2xl">
        <p className="label">The library</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          {languages.length} languages. Where do you begin?
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          World languages taught from English, plus a word-power course for
          English itself. The twelve world languages are full A1–C2 paths of 24
          short lessons; English word power adds 20 lessons from A2 up. Real
          pronunciation and a phrasebook on every course.
          Go deep on one, or wander between them — your progress is kept separately.
        </p>
      </header>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          {FILTERS.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setFilter(option)}
              className={cn(
                "rounded-full border px-3.5 py-1.5 text-xs font-medium transition",
                filter === option
                  ? "border-brand/40 bg-brand/10 text-brand"
                  : "border-line bg-surface text-muted hover:border-line-strong hover:text-fg"
              )}
            >
              {option}
            </button>
          ))}
        </div>
        <label className="relative flex items-center">
          <Search className="pointer-events-none absolute left-3.5 size-4 text-faint" />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search languages or regions"
            className="input h-10 !rounded-full !py-2 pl-10 text-sm sm:w-64"
            aria-label="Search languages"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filtered.map((language) => {
          const stats = languageStats(progress, language.code);
          const started = stats.lessonsDone > 0;
          return (
            <Link
              key={language.code}
              href={`/languages/${language.code}`}
              className="group relative overflow-hidden rounded-4xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-line-strong"
            >
              <div
                className="pointer-events-none absolute -right-14 -top-16 size-44 rounded-full opacity-0 blur-3xl transition duration-500 group-hover:opacity-25"
                style={{ background: language.accent.to }}
              />
              <div className="relative flex items-start justify-between">
                <LanguageMark language={language} size="lg" />
                <span className="rounded-full border border-line px-2.5 py-1 text-[10px] uppercase tracking-wider text-faint">
                  {language.difficulty}
                </span>
              </div>
              <h2 className="relative mt-5 font-display text-2xl font-semibold tracking-tight">
                {language.name}
              </h2>
              <p className="relative text-sm text-muted">
                {language.nativeName !== language.name
                  ? `${language.nativeName} · `
                  : ""}
                {language.region}
              </p>
              <p className="relative mt-3 min-h-10 text-sm leading-relaxed text-muted">
                {language.tagline}
              </p>

              <div className="relative mt-5 flex items-center justify-between text-[11px] text-faint">
                <span>{language.lessons.length} lessons · {levelRange(language.lessons)}</span>
                <span>{stats.vocabulary} words</span>
                <span>
                  {!started
                    ? "new course"
                    : stats.due > 0
                      ? `${stats.due} due`
                      : "no reviews due"}
                </span>
              </div>
              <div className="relative mt-2">
                <ProgressBar
                  value={hydrated ? stats.lessonPercent : 0}
                  color={language.accent.to}
                />
              </div>

              <div className="relative mt-4 flex items-center justify-between">
                <span className="text-[11px] text-muted">
                  {started
                    ? `${stats.lessonsDone} of ${stats.lessonsTotal} lessons complete`
                    : "Not started yet"}
                </span>
                <span
                  className="inline-flex items-center gap-1 text-xs font-medium"
                  style={{ color: readableAccent(language.accent.from) }}
                >
                  {started ? "Continue" : "Explore"}
                  <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="rounded-4xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <SlidersHorizontal className="mx-auto size-6 text-faint" />
          <p className="mt-3 text-sm font-medium">No languages match that search</p>
          <p className="mt-1 text-xs text-muted">
            Try a different name or clear the filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setFilter("All");
            }}
            className="btn btn-ghost mt-5 h-10 px-4 text-xs"
          >
            Clear filters
          </button>
        </div>
      )}

      <div className="rounded-3xl border border-line bg-surface/50 p-5 text-xs leading-relaxed text-muted">
        <strong className="font-semibold text-fg">A note on difficulty.</strong>{" "}
        &ldquo;Easy&rdquo; means the script and sounds are close to English, not
        that the language is simple. Japanese, Mandarin Chinese and Arabic are
        rated challenging because of their writing systems and formality — but
        every lesson here is still short enough to finish today.
      </div>
    </div>
  );
}
