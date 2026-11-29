import { allVocab, getLanguage, languages } from "./content";
import { addDays, daysBetween, levelInfo, todayKey } from "./utils";

export type CardState = {
  box: number;
  due: string;
  seen: number;
  correct: number;
  lapses: number;
  lastSeen: string;
};

export type LessonRecord = {
  bestScore: number;
  completions: number;
  lastAt: string;
  xp: number;
};

export type LanguageProgress = {
  lessons: Record<string, LessonRecord>;
  cards: Record<string, CardState>;
};

export type Progress = {
  version: 1;
  name: string;
  xp: number;
  streak: { count: number; last: string | null; best: number };
  goal: number;
  daily: { date: string; xp: number };
  languages: Record<string, LanguageProgress>;
  favorites: string[];
  achievements: string[];
  history: Record<string, number>;
  lastLesson?: { lang: string; lessonId: string; at: string };
  settings: { theme: "dark" | "light"; autoplay: boolean; sound: boolean };
  createdAt: string;
};

export const CARD_INTERVALS = [0, 1, 2, 4, 7, 14, 30];

export function createEmptyProgress(): Progress {
  return {
    version: 1,
    name: "",
    xp: 0,
    streak: { count: 0, last: null, best: 0 },
    goal: 30,
    daily: { date: todayKey(), xp: 0 },
    languages: {},
    favorites: [],
    achievements: [],
    history: {},
    settings: { theme: "dark", autoplay: true, sound: true },
    createdAt: new Date().toISOString(),
  };
}

export function emptyLanguage(): LanguageProgress {
  return { lessons: {}, cards: {} };
}

export function getLanguageProgress(progress: Progress, code: string): LanguageProgress {
  return progress.languages[code] ?? emptyLanguage();
}

export function xpToday(progress: Progress): number {
  return progress.daily.date === todayKey() ? progress.daily.xp : 0;
}

export function dueCardKeys(progress: Progress, now = todayKey()): string[] {
  const keys: string[] = [];
  for (const [code, entry] of Object.entries(progress.languages)) {
    for (const [itemId, card] of Object.entries(entry.cards)) {
      if (card.seen > 0 && card.due <= now) keys.push(`${code}:${itemId}`);
    }
  }
  return keys;
}

export function learnedCardCount(progress: Progress, code?: string): number {
  const entries = code
    ? [progress.languages[code]].filter(Boolean)
    : Object.values(progress.languages);
  return entries.reduce(
    (total, entry) =>
      total + Object.values(entry.cards).filter((card) => card.seen > 0).length,
    0
  );
}

export function nextBox(card: CardState | undefined, correct: boolean, lapses?: number) {
  if (!card) {
    return { box: correct ? 1 : 0, lapses: correct ? 0 : (lapses ?? 1) };
  }
  if (!correct) {
    return { box: 0, lapses: card.lapses + 1 };
  }
  return { box: Math.min(CARD_INTERVALS.length - 1, card.box + 1), lapses: card.lapses };
}

export function applyCardResult(
  progress: Progress,
  code: string,
  itemId: string,
  correct: boolean,
  boxOverride?: number
): Progress {
  const language = progress.languages[code] ?? emptyLanguage();
  const existing = language.cards[itemId];
  const computed = nextBox(existing, correct);
  const box = boxOverride ?? computed.box;
  const today = todayKey();
  const interval = CARD_INTERVALS[Math.min(box, CARD_INTERVALS.length - 1)];
  const card: CardState = {
    box,
    due: correct ? addDays(today, Math.max(1, interval)) : today,
    seen: (existing?.seen ?? 0) + 1,
    correct: (existing?.correct ?? 0) + (correct ? 1 : 0),
    lapses: boxOverride !== undefined ? existing?.lapses ?? 0 : computed.lapses,
    lastSeen: today,
  };
  return {
    ...progress,
    languages: {
      ...progress.languages,
      [code]: { ...language, cards: { ...language.cards, [itemId]: card } },
    },
  };
}

const ACHIEVEMENTS = [
  { id: "first-step", title: "First steps", description: "Complete your first lesson", icon: "🌱" },
  { id: "streak-3", title: "On a roll", description: "Study 3 days in a row", icon: "🔥" },
  { id: "streak-7", title: "Week one", description: "Study 7 days in a row", icon: "📅" },
  { id: "xp-100", title: "Warming up", description: "Earn 100 XP", icon: "⚡" },
  { id: "xp-500", title: "Deep dive", description: "Earn 500 XP", icon: "🌊" },
  { id: "xp-1000", title: "Thousand words", description: "Earn 1,000 XP", icon: "📚" },
  { id: "polyglot", title: "Polyglot in progress", description: "Complete a lesson in 3 languages", icon: "🗺️" },
  { id: "cards-50", title: "Card shark", description: "Review 50 vocabulary cards", icon: "🃏" },
] as const;

export const ACHIEVEMENT_LIST = ACHIEVEMENTS;

export function checkAchievements(progress: Progress): string[] {
  const unlocked = new Set(progress.achievements);
  const completedLessons = Object.values(progress.languages).reduce(
    (total, entry) => total + Object.keys(entry.lessons).length,
    0
  );
  const languagesStudied = Object.values(progress.languages).filter(
    (entry) => Object.keys(entry.lessons).length > 0
  ).length;
  const cardsSeen = Object.values(progress.languages).reduce(
    (total, entry) => total + Object.values(entry.cards).filter((c) => c.seen > 0).length,
    0
  );
  if (completedLessons >= 1) unlocked.add("first-step");
  if (progress.streak.best >= 3 || progress.streak.count >= 3) unlocked.add("streak-3");
  if (progress.streak.best >= 7 || progress.streak.count >= 7) unlocked.add("streak-7");
  if (progress.xp >= 100) unlocked.add("xp-100");
  if (progress.xp >= 500) unlocked.add("xp-500");
  if (progress.xp >= 1000) unlocked.add("xp-1000");
  if (languagesStudied >= 3) unlocked.add("polyglot");
  if (cardsSeen >= 50) unlocked.add("cards-50");
  return [...unlocked];
}

/** Add XP, roll the daily counter, and update streak. */
export function addXp(progress: Progress, amount: number): Progress {
  if (amount <= 0) return progress;
  const today = todayKey();
  const base: Progress = {
    ...progress,
    xp: progress.xp + amount,
    daily:
      progress.daily.date === today
        ? { date: today, xp: progress.daily.xp + amount }
        : { date: today, xp: amount },
    history: {
      ...progress.history,
      [today]: (progress.history[today] ?? 0) + amount,
    },
  };
  const last = progress.streak.last;
  let streakCount = progress.streak.count;
  if (!last) streakCount = 1;
  else {
    const diff = daysBetween(last, today);
    if (diff === 1) streakCount = progress.streak.count + 1;
    else if (diff > 1) streakCount = 1;
    else streakCount = Math.max(1, progress.streak.count);
  }
  return {
    ...base,
    streak: {
      count: streakCount,
      last: today,
      best: Math.max(progress.streak.best, streakCount),
    },
  };
}

export function completeLesson(
  progress: Progress,
  options: {
    lang: string;
    lessonId: string;
    correct: number;
    total: number;
    xp: number;
    results: { vocabId: string; correct: boolean }[];
  }
): Progress {
  const { lang, lessonId, correct, total, xp, results } = options;
  const language = progress.languages[lang] ?? emptyLanguage();
  const score = total > 0 ? Math.round((correct / total) * 100) : 0;
  const previous = language.lessons[lessonId];
  const record: LessonRecord = {
    bestScore: Math.max(previous?.bestScore ?? 0, score),
    completions: (previous?.completions ?? 0) + 1,
    lastAt: new Date().toISOString(),
    xp: (previous?.xp ?? 0) + xp,
  };
  let next: Progress = {
    ...progress,
    languages: {
      ...progress.languages,
      [lang]: {
        ...language,
        lessons: { ...language.lessons, [lessonId]: record },
      },
    },
    lastLesson: { lang, lessonId, at: new Date().toISOString() },
  };
  for (const result of results) {
    next = applyCardResult(next, lang, result.vocabId, result.correct);
  }
  next = addXp(next, xp);
  next.achievements = checkAchievements(next);
  return next;
}

export function toggleFavorite(progress: Progress, key: string): Progress {
  const has = progress.favorites.includes(key);
  return {
    ...progress,
    favorites: has
      ? progress.favorites.filter((item) => item !== key)
      : [...progress.favorites, key],
  };
}

/** Per-language completion stats. */
export function languageStats(progress: Progress, code: string) {
  const language = getLanguage(code);
  const entry = progress.languages[code] ?? emptyLanguage();
  const lessonsTotal = language?.lessons.length ?? 0;
  const lessonsDone = Object.keys(entry.lessons).length;
  const cards = Object.values(entry.cards);
  const seen = cards.filter((card) => card.seen > 0).length;
  const due = cards.filter((card) => card.seen > 0 && card.due <= todayKey()).length;
  const mastered = cards.filter((card) => card.box >= 4).length;
  const vocabTotal = language ? allVocab(language).length : 0;
  return {
    lessonsDone,
    lessonsTotal,
    percent: lessonsTotal ? Math.round((seen / Math.max(1, vocabTotal)) * 100) : 0,
    lessonPercent: lessonsTotal ? Math.round((lessonsDone / lessonsTotal) * 100) : 0,
    seen,
    vocabulary: vocabTotal,
    due,
    mastered,
    xp: Object.values(entry.lessons).reduce((sum, lesson) => sum + lesson.xp, 0),
  };
}

export function totalStats(progress: Progress) {
  const langs = languages.map((language) => ({
    language,
    stats: languageStats(progress, language.code),
  }));
  const lessonsDone = langs.reduce((sum, item) => sum + item.stats.lessonsDone, 0);
  const wordsSeen = langs.reduce((sum, item) => sum + item.stats.seen, 0);
  const due = dueCardKeys(progress).length;
  return {
    langs,
    lessonsDone,
    lessonsTotal: languages.reduce((sum, l) => sum + l.lessons.length, 0),
    wordsSeen,
    due,
    level: levelInfo(progress.xp),
  };
}

/** Merge two progress snapshots (used when signing in to cloud sync). */
export function mergeProgress(local: Progress, remote: Progress): Progress {
  const merged: Progress = {
    ...local,
    settings: local.settings ?? { theme: "dark", autoplay: true, sound: true },
    name: local.name || remote.name,
    xp: Math.max(local.xp, remote.xp),
    goal: local.goal,
    favorites: [...new Set([...local.favorites, ...remote.favorites])],
    achievements: [...new Set([...local.achievements, ...remote.achievements])],
    history: { ...remote.history },
    languages: {},
  };
  for (const [date, xp] of Object.entries(local.history)) {
    merged.history[date] = Math.max(merged.history[date] ?? 0, xp);
  }
  const streakSource =
    (local.streak.last ?? "") >= (remote.streak.last ?? "") ? local : remote;
  merged.streak = {
    count: streakSource.streak.count,
    last: streakSource.streak.last,
    best: Math.max(local.streak.best, remote.streak.best, streakSource.streak.count),
  };
  merged.daily =
    local.daily.date >= remote.daily.date ? local.daily : remote.daily;
  merged.lastLesson =
    (local.lastLesson?.at ?? "") >= (remote.lastLesson?.at ?? "")
      ? local.lastLesson
      : remote.lastLesson;

  const codes = new Set([
    ...Object.keys(local.languages),
    ...Object.keys(remote.languages),
  ]);
  for (const code of codes) {
    const a = local.languages[code] ?? emptyLanguage();
    const b = remote.languages[code] ?? emptyLanguage();
    const lessons: Record<string, LessonRecord> = { ...a.lessons };
    for (const [id, record] of Object.entries(b.lessons)) {
      const existing = lessons[id];
      lessons[id] = existing
        ? {
            bestScore: Math.max(existing.bestScore, record.bestScore),
            completions: Math.max(existing.completions, record.completions),
            lastAt: existing.lastAt > record.lastAt ? existing.lastAt : record.lastAt,
            xp: Math.max(existing.xp, record.xp),
          }
        : record;
    }
    const cards: Record<string, CardState> = { ...a.cards };
    for (const [id, card] of Object.entries(b.cards)) {
      const existing = cards[id];
      if (!existing) cards[id] = card;
      else {
        const newer = (card.lastSeen ?? "") > (existing.lastSeen ?? "");
        const chosen = newer ? card : existing;
        cards[id] = {
          ...chosen,
          box: Math.max(existing.box, card.box),
          seen: Math.max(existing.seen, card.seen),
          correct: Math.max(existing.correct, card.correct),
          lapses: Math.max(existing.lapses, card.lapses),
          due: newer ? card.due : existing.due,
        };
      }
    }
    merged.languages[code] = { lessons, cards };
  }
  merged.achievements = checkAchievements(merged);
  return merged;
}
