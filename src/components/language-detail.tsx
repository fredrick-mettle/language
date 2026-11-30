"use client";

import {
  ArrowRight,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Compass,
  Globe2,
  Headphones,
  Info,
  Play,
  Sparkles,
  Users,
} from "lucide-react";
import Link from "next/link";
import { useMemo, useState } from "react";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar, ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { SpeakButton } from "@/components/speak-button";
import {
  CATEGORY_META,
  LEVELS,
  LEVEL_ORDER,
  levelRange,
  lessonLevel,
  type Language,
} from "@/lib/content";
import { languageStats } from "@/lib/progress";
import { cn, readableAccent } from "@/lib/utils";

type Tab = "lessons" | "script" | "culture";

const TABS: { id: Tab; label: string }[] = [
  { id: "lessons", label: "Lessons" },
  { id: "script", label: "Sounds & script" },
  { id: "culture", label: "Culture" },
];

export function LanguageDetail({ language }: { language: Language }) {
  const { progress, hydrated } = useProgress();
  const [tab, setTab] = useState<Tab>("lessons");
  const stats = languageStats(progress, language.code);
  const entry = progress.languages[language.code];
  const nextLesson =
    language.lessons.find((lesson) => !entry?.lessons?.[lesson.id]) ??
    language.lessons[0];
  const units = useMemo(
    () =>
      LEVEL_ORDER.map((code) => ({
        meta: LEVELS[code],
        lessons: language.lessons.filter(
          (lesson) => lessonLevel(lesson) === code
        ),
      })).filter((group) => group.lessons.length > 0),
    [language.lessons]
  );

  const previewItems = (language.lessons[0]?.vocab ?? []).slice(0, 4);

  return (
    <div className="space-y-6">
      <nav className="flex items-center gap-1.5 text-xs text-faint">
        <Link href="/languages" className="transition hover:text-fg">
          Languages
        </Link>
        <ChevronRight className="size-3.5" />
        <span className="text-muted">{language.name}</span>
      </nav>

      {/* Hero */}
      <section className="relative overflow-hidden rounded-5xl border border-line bg-surface p-6 sm:p-8 lg:p-10">
        <div
          className="pointer-events-none absolute -right-24 -top-28 size-96 rounded-full opacity-20 blur-3xl"
          style={{ background: language.accent.to }}
        />
        <div
          className="pointer-events-none absolute -bottom-40 left-1/4 size-80 rounded-full opacity-10 blur-3xl"
          style={{ background: language.accent.from }}
        />
        <div className="relative flex flex-col gap-8 lg:flex-row lg:justify-between">
          <div className="max-w-2xl">
            <div className="flex items-center gap-4">
              <LanguageMark language={language} size="xl" />
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-faint">
                  {language.family}
                </p>
                <h1 className="mt-1 font-display text-4xl font-semibold leading-none tracking-tight sm:text-5xl">
                  {language.name}
                </h1>
                {language.nativeName !== language.name && (
                  <p className="mt-2 font-serif text-xl italic text-muted">
                    {language.nativeName}
                  </p>
                )}
              </div>
            </div>

            <p className="mt-6 text-sm leading-relaxed text-muted sm:text-[15px]">
              {language.description}
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="chip">
                <Users className="size-3.5" /> {language.speakers}
              </span>
              <span className="chip">
                <Globe2 className="size-3.5" /> {language.region}
              </span>
              <span className="chip">
                <Sparkles className="size-3.5" /> {language.difficulty}
              </span>
              <span className="chip">
                <Headphones className="size-3.5" /> {language.lessons.length} lessons ·{" "}
                {levelRange(language.lessons)}
              </span>
              <span className="chip">
                <Sparkles className="size-3.5" /> Audio on every word
              </span>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href={`/lesson/${language.code}/${nextLesson.id}`}
                className="btn btn-primary h-12 px-6"
              >
                <Play className="size-4" />
                {stats.lessonsDone > 0 ? "Continue learning" : "Start lesson 1"}
              </Link>
              <Link
                href={`/phrasebook?lang=${language.code}`}
                className="btn btn-ghost h-12 px-5"
              >
                <BookOpen className="size-4" /> Phrasebook
              </Link>
            </div>
          </div>

          {/* Progress summary */}
          <div className="w-full shrink-0 lg:max-w-[290px]">
            <div className="rounded-3xl border border-line bg-surface-2/60 p-5 backdrop-blur">
              <div className="flex items-center justify-between">
                <p className="label">Your progress</p>
                <span className="text-[11px] text-faint">
                  {stats.lessonsDone}/{stats.lessonsTotal} lessons
                </span>
              </div>
              <div className="mt-4 flex items-center gap-4">
                <ProgressRing
                  value={hydrated ? stats.lessonPercent : 0}
                  size={76}
                  stroke={6}
                  color={language.accent.to}
                >
                  <span className="text-center">
                    <span className="block font-display text-lg font-semibold leading-none">
                      {hydrated ? stats.lessonPercent : 0}%
                    </span>
                    <span className="text-[9px] uppercase tracking-wider text-faint">
                      course
                    </span>
                  </span>
                </ProgressRing>
                <div className="space-y-1.5 text-xs">
                  <p>
                    <span className="font-semibold">{hydrated ? stats.seen : 0}</span>{" "}
                    <span className="text-muted">of {stats.vocabulary} words met</span>
                  </p>
                  <p>
                    <span className="font-semibold">{hydrated ? stats.mastered : 0}</span>{" "}
                    <span className="text-muted">mastered</span>
                  </p>
                  <p>
                    <span className="font-semibold">{hydrated ? stats.due : 0}</span>{" "}
                    <span className="text-muted">cards due</span>
                  </p>
                </div>
              </div>
              <div className="mt-4 border-t border-line pt-3">
                <p className="text-[10px] uppercase tracking-wider text-faint">
                  Up next
                </p>
                <p className="mt-1 text-sm font-medium">{nextLesson.title}</p>
                <Link
                  href={`/lesson/${language.code}/${nextLesson.id}`}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-brand"
                >
                  Jump in <ArrowRight className="size-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tabs */}
      <div className="hide-scrollbar flex gap-1 overflow-x-auto border-b border-line">
        {TABS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id)}
            className={cn(
              "relative shrink-0 px-4 py-3 text-sm font-medium transition",
              tab === item.id ? "text-fg" : "text-muted hover:text-fg"
            )}
          >
            {item.label}
            {tab === item.id && (
              <span className="absolute inset-x-3 -bottom-px h-0.5 rounded-full bg-brand" />
            )}
          </button>
        ))}
      </div>

      {tab === "lessons" && (
        <div className="space-y-8 reveal">
          {units.map(({ meta, lessons }) => (
            <section key={meta.title}>
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="flex items-center gap-2 text-sm font-semibold">
                    <span>{meta.icon}</span> {meta.code} · {meta.title}
                  </p>
                  <p className="mt-1 text-xs text-muted">{meta.subtitle}</p>
                </div>
                <span className="text-[11px] text-faint">
                  {lessons.filter((lesson) => entry?.lessons?.[lesson.id]).length}/
                  {lessons.length} done
                </span>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                {lessons.map((lesson) => {
                  const record = entry?.lessons?.[lesson.id];
                  const isNext = lesson.id === nextLesson.id;
                  const wordsSeen = lesson.vocab.filter(
                    (item) => entry?.cards?.[item.id]?.seen
                  ).length;
                  return (
                    <Link
                      key={lesson.id}
                      href={`/lesson/${language.code}/${lesson.id}`}
                      className={cn(
                        "group relative flex flex-col overflow-hidden rounded-3xl border bg-surface p-5 transition duration-300 hover:-translate-y-0.5",
                        isNext && !record
                          ? "border-brand/30"
                          : "border-line hover:border-line-strong"
                      )}
                    >
                      {isNext && !record && (
                        <span className="absolute right-4 top-4 rounded-full bg-brand px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider text-brand-ink">
                          Up next
                        </span>
                      )}
                      <div className="flex items-center gap-3">
                        <span
                          className="grid size-11 shrink-0 place-items-center rounded-2xl text-lg"
                          style={{
                            background: `${language.accent.to}18`,
                            border: `1px solid ${language.accent.to}30`,
                          }}
                        >
                          {lesson.icon}
                        </span>
                        <div>
                          <p className="text-[10px] uppercase tracking-wider text-faint">
                            Lesson{" "}
                            {language.lessons.findIndex((item) => item.id === lesson.id) + 1}
                          </p>
                          <h3 className="font-display text-lg font-semibold leading-tight">
                            {lesson.title}
                          </h3>
                        </div>
                      </div>
                      <p className="mt-3 text-xs leading-relaxed text-muted">
                        {lesson.description}
                      </p>
                      <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-faint">
                        <span className="inline-flex items-center gap-1">
                          <BookOpen className="size-3" /> {lesson.vocab.length} words
                        </span>
                        <span className="rounded-full bg-surface-2 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-muted">
                          {lessonLevel(lesson)}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="size-3" /> ~4 min
                        </span>
                        {wordsSeen > 0 && (
                          <span className="inline-flex items-center gap-1 text-good">
                            <CheckCircle2 className="size-3" /> {wordsSeen} met
                          </span>
                        )}
                        {record && (
                          <span className="ml-auto font-semibold text-fg">
                            {record.bestScore}%
                          </span>
                        )}
                      </div>
                      <div className="mt-3">
                        <ProgressBar
                          value={hydrated ? (wordsSeen / lesson.vocab.length) * 100 : 0}
                          color={language.accent.to}
                          className="h-1"
                        />
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          ))}

          <section className="rounded-3xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="label">From the phrasebook</p>
                <h3 className="mt-1.5 font-display text-xl font-semibold">
                  Start with these
                </h3>
              </div>
              <Link
                href={`/phrasebook?lang=${language.code}`}
                className="btn btn-ghost h-9 px-4 text-xs"
              >
                All phrases <ArrowRight className="size-3.5" />
              </Link>
            </div>
            <div className="mt-4 grid gap-2 sm:grid-cols-2">
              {previewItems.map((item) => (
                <div
                  key={item.id}
                  className="flex items-center gap-3 rounded-2xl border border-line bg-surface-2/50 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{item.target}</p>
                    <p className="truncate text-xs text-muted">
                      {item.roman && <span className="text-faint">{item.roman} · </span>}
                      {item.english}
                    </p>
                  </div>
                  <SpeakButton text={item.target} locale={language.ttsLocale} />
                </div>
              ))}
            </div>
          </section>
        </div>
      )}

      {tab === "script" && (
        <div className="space-y-5 reveal">
          <section className="rounded-4xl border border-line bg-surface p-6 sm:p-8">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <p className="label">{language.script.name}</p>
                <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
                  How the writing works
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted">
                  {language.script.intro}
                </p>
              </div>
              <span className="chip">
                <Compass className="size-3.5" />
                {language.script.direction === "rtl"
                  ? "Right to left"
                  : "Left to right"}
              </span>
            </div>
            {language.ttsFallback && (
              <p className="mt-5 flex gap-2 rounded-2xl border border-warn/20 bg-warn/[0.06] px-4 py-3 text-xs leading-relaxed text-warn">
                <Info className="mt-0.5 size-4 shrink-0" />
                {language.ttsFallback}
              </p>
            )}
          </section>

          <div
            className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4"
            dir={language.script.direction}
          >
            {language.script.chars.map((char) => (
              <div
                key={`${char.char}-${char.name}`}
                className="group rounded-3xl border border-line bg-surface p-5 transition hover:border-line-strong"
              >
                <div className="flex items-start justify-between">
                  <p
                    className="font-display text-4xl font-medium leading-none"
                    style={{ color: readableAccent(language.accent.from) }}
                  >
                    {char.char}
                  </p>
                  <SpeakButton
                    text={char.example?.split(" — ")[0] ?? char.char}
                    locale={language.ttsLocale}
                    variant="icon"
                    className="size-8"
                  />
                </div>
                <p className="mt-4 text-sm font-semibold">{char.name}</p>
                <p className="mt-1 text-xs leading-relaxed text-muted">{char.sound}</p>
                {char.example && (
                  <p className="mt-3 border-t border-line pt-3 text-[11px] text-faint">
                    {char.example}
                  </p>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "culture" && (
        <div className="grid gap-4 lg:grid-cols-[1.3fr_1fr] reveal">
          <section className="rounded-4xl border border-line bg-surface p-6 sm:p-8">
            <p className="label">Worth knowing</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
              Five things that make {language.name} click
            </h2>
            <ol className="mt-6 space-y-5">
              {language.facts.map((fact, index) => (
                <li key={fact} className="flex gap-4">
                  <span
                    className="grid size-7 shrink-0 place-items-center rounded-full text-[11px] font-semibold"
                    style={{
                      background: `${language.accent.to}18`,
                      color: readableAccent(language.accent.from),
                    }}
                  >
                    {String(index + 1).padStart(2, "0")}
                  </span>
                  <p className="text-sm leading-relaxed text-muted">{fact}</p>
                </li>
              ))}
            </ol>
          </section>

          <div className="space-y-4">
            <section className="rounded-4xl border border-line bg-surface p-6">
              <Globe2 className="size-5 text-faint" />
              <h3 className="mt-3 font-display text-lg font-semibold">
                Where it&apos;s spoken
              </h3>
              <p className="mt-1.5 text-sm leading-relaxed text-muted">
                {language.region}
              </p>
              <p className="mt-3 text-xs text-faint">{language.speakers}</p>
              <div className="mt-4 flex items-center gap-2 border-t border-line pt-4 text-xs text-muted">
                <Users className="size-4 text-faint" />
                Spoken by millions — and by someone you can meet today.
              </div>
            </section>

            <section className="rounded-4xl border border-line bg-surface p-6">
              <BookOpen className="size-5 text-faint" />
              <h3 className="mt-3 font-display text-lg font-semibold">
                Words to take with you
              </h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {Object.values(CATEGORY_META).map((category) => (
                  <span key={category.label} className="chip !text-[10px]">
                    {category.icon} {category.label}
                  </span>
                ))}
              </div>
              <Link
                href={`/phrasebook?lang=${language.code}`}
                className="btn btn-dark mt-5 w-full"
              >
                Open phrasebook <ArrowRight className="size-4" />
              </Link>
            </section>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2 rounded-2xl border border-line bg-surface/50 px-4 py-3 text-[11px] text-faint">
        <CheckCircle2 className="size-4 shrink-0" />
        Every lesson is free, with no locked units and no ads. Take your time.
      </div>
    </div>
  );
}
