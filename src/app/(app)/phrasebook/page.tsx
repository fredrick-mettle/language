"use client";

import { ArrowRight, BookOpen, Search, Star, Volume2, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LanguageMark } from "@/components/language-mark";
import { useProgress } from "@/components/progress-provider";
import { SpeakButton } from "@/components/speak-button";
import {
  CATEGORY_META,
  allVocab,
  languages,
  type Language,
  type Vocab,
  type VocabCategory,
} from "@/lib/content";
import { cn, normalizeAnswer } from "@/lib/utils";

type Entry = { language: Language; vocab: Vocab };

const CATEGORIES = Object.keys(CATEGORY_META) as VocabCategory[];

export default function PhrasebookPage() {
  const { progress, toggleFavorite } = useProgress();
  const [lang, setLang] = useState("all");
  const [category, setCategory] = useState<"all" | VocabCategory>("all");
  const [query, setQuery] = useState("");
  const [savedOnly, setSavedOnly] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requested = params.get("lang");
    if (requested && languages.some((language) => language.code === requested)) {
      setLang(requested);
    }
  }, []);

  const allEntries = useMemo<Entry[]>(
    () =>
      languages.flatMap((language) =>
        allVocab(language).map((vocab) => ({ language, vocab }))
      ),
    []
  );

  const filtered = useMemo(() => {
    const needle = normalizeAnswer(query);
    return allEntries.filter(({ language, vocab }) => {
      if (lang !== "all" && language.code !== lang) return false;
      if (category !== "all" && vocab.category !== category) return false;
      if (savedOnly && !progress.favorites.includes(`${language.code}:${vocab.id}`)) {
        return false;
      }
      if (!needle) return true;
      return (
        normalizeAnswer(vocab.target).includes(needle) ||
        normalizeAnswer(vocab.english).includes(needle) ||
        normalizeAnswer(vocab.roman ?? "").includes(needle) ||
        normalizeAnswer(language.name).includes(needle)
      );
    });
  }, [allEntries, lang, category, savedOnly, query, progress.favorites]);

  const availableCategories = useMemo(() => {
    const present = new Set(
      allEntries
        .filter((entry) => lang === "all" || entry.language.code === lang)
        .map((entry) => entry.vocab.category)
    );
    return CATEGORIES.filter((id) => present.has(id));
  }, [allEntries, lang]);

  useEffect(() => {
    if (category !== "all" && !availableCategories.includes(category)) {
      setCategory("all");
    }
  }, [availableCategories, category]);

  const browsingAllLanguages =
    lang === "all" && !query.trim() && category === "all" && !savedOnly;

  const groups = useMemo(() => {
    if (lang === "all") {
      return languages
        .map((language) => {
          const matches = filtered.filter(
            (entry) => entry.language.code === language.code
          );
          return {
            key: language.code,
            title: language.name,
            subtitle: language.nativeName,
            language,
            category: undefined as VocabCategory | undefined,
            items: browsingAllLanguages ? matches.slice(0, 6) : matches,
            total: matches.length,
          };
        })
        .filter((group) => group.items.length > 0);
    }
    return CATEGORIES.map((id) => {
      const matches = filtered.filter((entry) => entry.vocab.category === id);
      return {
        key: id,
        title: CATEGORY_META[id].label,
        subtitle: `${CATEGORY_META[id].icon}`,
        language: undefined as Language | undefined,
        category: id,
        items: matches,
        total: matches.length,
      };
    }).filter((group) => group.items.length > 0);
  }, [filtered, lang, browsingAllLanguages]);

  const activeLanguage =
    lang === "all" ? undefined : languages.find((language) => language.code === lang);

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-xl">
          <p className="label">Phrasebook</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your words, all in one place.
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {allEntries.length.toLocaleString()} phrases across {languages.length} languages.
            Search, listen, star the ones you love — then practise your saved
            list.
          </p>
        </div>
        <Link href="/practice?source=favorites" className="btn btn-ghost h-10 px-4 text-xs">
          <Volume2 className="size-4" /> Practise saved words
        </Link>
      </header>

      <div className="rounded-4xl border border-line bg-surface p-4 sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <label className="relative flex flex-1 items-center">
            <Search className="pointer-events-none absolute left-3.5 size-4 text-faint" />
            <input
              value={query}
              onChange={(event) => setQuery(event.target.value)}
              placeholder="Search by word or meaning…"
              className="input h-11 !rounded-full !py-2 pl-10 pr-10 text-sm"
              aria-label="Search phrases"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                className="absolute right-3 grid size-6 place-items-center rounded-full text-faint transition hover:text-fg"
                aria-label="Clear search"
              >
                <X className="size-3.5" />
              </button>
            )}
          </label>
          <button
            type="button"
            onClick={() => setSavedOnly((value) => !value)}
            className={cn(
              "inline-flex items-center justify-center gap-2 rounded-full border px-4 py-2.5 text-xs font-medium transition",
              savedOnly
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-line bg-surface-2/50 text-muted hover:border-line-strong hover:text-fg"
            )}
            aria-pressed={savedOnly}
          >
            <Star className={cn("size-3.5", savedOnly && "fill-current")} />
            Saved only
            <span className="rounded-full bg-surface-3 px-1.5 text-[10px] text-muted">
              {progress.favorites.length}
            </span>
          </button>
        </div>

        <div className="hide-scrollbar mt-4 flex gap-1.5 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setLang("all")}
            className={cn(
              "shrink-0 rounded-full border px-3 py-1.5 text-xs font-medium transition",
              lang === "all"
                ? "border-brand/40 bg-brand/10 text-brand"
                : "border-line bg-surface-2/40 text-muted hover:border-line-strong"
            )}
          >
            All languages
          </button>
          {languages.map((language) => (
            <button
              key={language.code}
              type="button"
              onClick={() => setLang(language.code)}
              className={cn(
                "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition",
                lang === language.code
                  ? "border-brand/40 bg-brand/10 text-brand"
                  : "border-line bg-surface-2/40 text-muted hover:border-line-strong"
              )}
            >
              <span
                className="size-1.5 rounded-full"
                style={{ background: language.accent.to }}
              />
              {language.name}
            </button>
          ))}
        </div>

        <div className="mt-2 flex flex-wrap gap-1.5">
          <button
            type="button"
            onClick={() => setCategory("all")}
            className={cn(
              "rounded-full px-2.5 py-1 text-[11px] transition",
              category === "all"
                ? "bg-fg text-bg"
                : "text-muted hover:bg-surface-2 hover:text-fg"
            )}
          >
            Everything
          </button>
          {availableCategories.map((id) => (
            <button
              key={id}
              type="button"
              onClick={() => setCategory(id)}
              className={cn(
                "rounded-full px-2.5 py-1 text-[11px] transition",
                category === id
                  ? "bg-fg text-bg"
                  : "text-muted hover:bg-surface-2 hover:text-fg"
              )}
            >
              {CATEGORY_META[id].icon} {CATEGORY_META[id].label}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-xs text-muted">
        <p>
          {filtered.length} {filtered.length === 1 ? "phrase" : "phrases"}
          {activeLanguage ? ` in ${activeLanguage.name}` : ""}
        </p>
        <p className="text-faint">{savedOnly ? "Showing saved" : "Tap ★ to save"}</p>
      </div>

      {groups.length === 0 && (
        <div className="rounded-4xl border border-dashed border-line bg-surface/50 px-6 py-16 text-center">
          <BookOpen className="mx-auto size-6 text-faint" />
          <p className="mt-3 text-sm font-medium">No phrases found</p>
          <p className="mt-1 text-xs text-muted">
            Try another search, or clear the filters.
          </p>
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setCategory("all");
              setSavedOnly(false);
              setLang("all");
            }}
            className="btn btn-ghost mt-5 h-9 px-4 text-xs"
          >
            Reset filters
          </button>
        </div>
      )}

      <div className="space-y-6">
        {groups.map((group) => (
          <section key={group.key}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                {group.language ? (
                  <LanguageMark language={group.language} size="sm" />
                ) : (
                  <span className="grid size-9 place-items-center rounded-xl border border-line bg-surface-2 text-base">
                    {group.subtitle}
                  </span>
                )}
                <div>
                  <h2 className="font-display text-lg font-semibold leading-tight">
                    {group.title}
                  </h2>
                  <p className="text-[11px] text-faint">
                    {group.language
                      ? `${group.subtitle} · ${
                          group.items.length < group.total
                            ? `${group.items.length} of ${group.total}`
                            : group.total
                        } phrases`
                      : `${group.items.length} phrases`}
                  </p>
                </div>
              </div>
              {group.language && (
                <Link
                  href={`/languages/${group.language.code}`}
                  className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-fg"
                >
                  Course <ArrowRight className="size-3.5" />
                </Link>
              )}
            </div>

            <div className="mt-3 overflow-hidden rounded-3xl border border-line bg-surface">
              <ul className="divide-y divide-line">
                {group.items.map(({ language, vocab }) => {
                  const key = `${language.code}:${vocab.id}`;
                  const saved = progress.favorites.includes(key);
                  return (
                    <li
                      key={key}
                      className="group flex items-center gap-3 px-4 py-3.5 transition hover:bg-surface-2/40 sm:px-5"
                    >
                      {lang === "all" && group.category === undefined && (
                        <span
                          className="hidden size-1.5 shrink-0 rounded-full sm:block"
                          style={{ background: language.accent.to }}
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                          <p
                            className="text-[15px] font-medium"
                            dir={language.script.direction}
                          >
                            {vocab.target}
                          </p>
                          {vocab.roman && (
                            <span className="text-[11px] text-faint">
                              {vocab.roman}
                            </span>
                          )}
                        </div>
                        <p className="mt-0.5 truncate text-xs text-muted">
                          {vocab.english}
                          {vocab.note && (
                            <span className="ml-2 text-faint">· {vocab.note}</span>
                          )}
                        </p>
                      </div>
                      <SpeakButton
                        text={vocab.target}
                        locale={language.ttsLocale}
                        className="size-9"
                      />
                      <button
                        type="button"
                        onClick={() => toggleFavorite(key)}
                        className={cn(
                          "grid size-9 place-items-center rounded-full transition",
                          saved
                            ? "text-brand"
                            : "text-faint hover:bg-surface-2 hover:text-muted"
                        )}
                        aria-label={saved ? "Remove from saved" : "Save phrase"}
                        aria-pressed={saved}
                      >
                        <Star className={cn("size-4", saved && "fill-current")} />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {group.language && group.items.length < group.total && (
                <div className="border-t border-line px-4 py-2.5 text-center">
                  <button
                    type="button"
                    onClick={() => {
                      setLang(group.language!.code);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    className="inline-flex items-center gap-1 text-xs font-medium text-muted transition hover:text-fg"
                  >
                    View all {group.total} in {group.language.name}
                    <ArrowRight className="size-3.5" />
                  </button>
                </div>
              )}
            </div>
          </section>
        ))}
      </div>

      {filtered.length > 0 && (
        <div className="flex flex-col items-center justify-between gap-3 rounded-3xl border border-line bg-surface/60 px-5 py-4 text-xs text-muted sm:flex-row">
          <p>
            Star words to build a personal list, then review them with spaced
            repetition.
          </p>
          <Link
            href="/practice"
            className="inline-flex items-center gap-1.5 font-medium text-brand"
          >
            Go to practice <ArrowRight className="size-3.5" />
          </Link>
        </div>
      )}
    </div>
  );
}
