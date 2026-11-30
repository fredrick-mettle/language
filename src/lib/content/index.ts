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
import type { Language, Lesson, Vocab } from "./types";

export * from "./types";

export const languages: Language[] = [
  spanish,
  french,
  german,
  italian,
  portuguese,
  japanese,
  korean,
  mandarin,
  hindi,
  arabic,
  swahili,
  twi,
  english,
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
  const units: Record<number, Lesson[]> = { 1: [], 2: [], 3: [] };
  for (const lesson of language.lessons) units[lesson.unit].push(lesson);
  return units;
}
