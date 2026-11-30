import { arabic } from "./arabic";
import { english } from "./english";
import { french } from "./french";
import { german } from "./german";
import { hindi } from "./hindi";
import { italian } from "./italian";
import { japanese } from "./japanese";
import { korean } from "./korean";
import { mandarin } from "./mandarin";
import { portuguese } from "./portuguese";
import { spanish } from "./spanish";
import { swahili } from "./swahili";
import { twi } from "./twi";
import type { CEFR, Language, Lesson, Vocab } from "./types";
import { lessonLevel } from "./types";
import { buildAdvancedLessons, type AdvancedPack } from "./curriculum";
import { arabicAdvanced } from "./advanced/arabic";
import { englishAdvanced } from "./advanced/english";
import { frenchAdvanced } from "./advanced/french";
import { germanAdvanced } from "./advanced/german";
import { hindiAdvanced } from "./advanced/hindi";
import { italianAdvanced } from "./advanced/italian";
import { japaneseAdvanced } from "./advanced/japanese";
import { koreanAdvanced } from "./advanced/korean";
import { mandarinAdvanced } from "./advanced/mandarin";
import { portugueseAdvanced } from "./advanced/portuguese";
import { spanishAdvanced } from "./advanced/spanish";
import { swahiliAdvanced } from "./advanced/swahili";
import { twiAdvanced } from "./advanced/twi";
import { LEVEL_ORDER } from "./types";

export * from "./types";

const FOREIGN_BASE_LEVELS: CEFR[] = ["A1", "A1", "A1", "A2", "A2", "A2"];
const ENGLISH_BASE_LEVELS: CEFR[] = ["A2", "A2", "A2", "B1", "B1", "B1"];

function unitFor(level: CEFR): number {
  return LEVEL_ORDER.indexOf(level) + 1;
}

/**
 * The six original lessons become the A1/A2 (or A2/B1 for English) core;
 * every course then continues through the shared B1–C2 curriculum.
 */
function buildCourse(
  base: Language,
  pack: AdvancedPack,
  baseLevels: CEFR[]
): Language {
  const core = base.lessons.map((lesson, index) => {
    const level = baseLevels[index] ?? baseLevels[baseLevels.length - 1];
    return { ...lesson, level, unit: unitFor(level) };
  });
  const lessons = [...core, ...buildAdvancedLessons(pack)].sort(
    (a, b) => unitFor(lessonLevel(a)) - unitFor(lessonLevel(b))
  );
  return { ...base, lessons };
}

export const languages: Language[] = [
  buildCourse(spanish, spanishAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(french, frenchAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(german, germanAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(italian, italianAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(portuguese, portugueseAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(japanese, japaneseAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(korean, koreanAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(mandarin, mandarinAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(hindi, hindiAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(arabic, arabicAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(swahili, swahiliAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(twi, twiAdvanced, FOREIGN_BASE_LEVELS),
  buildCourse(english, englishAdvanced, ENGLISH_BASE_LEVELS),
];

export const languageByCode: Record<string, Language> = Object.fromEntries(
  languages.map((language) => [language.code, language])
);

export const totalLessons = languages.reduce(
  (total, language) => total + language.lessons.length,
  0
);

export const totalPhrases = languages.reduce(
  (total, language) =>
    total + language.lessons.reduce((n, lesson) => n + lesson.vocab.length, 0),
  0
);

export function getLanguage(code: string): Language | undefined {
  return languageByCode[code];
}

export function getLesson(code: string, lessonId: string): Lesson | undefined {
  return getLanguage(code)?.lessons.find((lesson) => lesson.id === lessonId);
}

export function getVocabKey(languageCode: string, vocabId: string): string {
  return `${languageCode}:${vocabId}`;
}

/** Every vocab entry in a language, flattened (lesson order preserved). */
export function allVocab(language: Language): Vocab[] {
  return language.lessons.flatMap((lesson) => lesson.vocab);
}

export function vocabById(language: Language): Record<string, Vocab> {
  return Object.fromEntries(allVocab(language).map((item) => [item.id, item]));
}

export function findVocab(
  languageCode: string,
  vocabId: string
): Vocab | undefined {
  const language = getLanguage(languageCode);
  return language ? vocabById(language)[vocabId] : undefined;
}

export function lessonForVocab(language: Language, vocabId: string) {
  return language.lessons.find((lesson) =>
    lesson.vocab.some((item) => item.id === vocabId)
  );
}

export function lessonsByUnit(language: Language) {
  const units: Record<number, Lesson[]> = {};
  for (const lesson of language.lessons) {
    units[lesson.unit] = units[lesson.unit] ?? [];
    units[lesson.unit].push(lesson);
  }
  return units;
}
