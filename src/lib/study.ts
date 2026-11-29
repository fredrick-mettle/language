import { allVocab, getLanguage, type Vocab } from "./content";
import { dueCardKeys, type Progress } from "./progress";
import { todayKey } from "./utils";

export type StudyCard = { lang: string; vocab: Vocab };

function resolveKeys(keys: string[]): StudyCard[] {
  const cards: StudyCard[] = [];
  for (const key of keys) {
    const [lang, vocabId] = key.split(":");
    const language = getLanguage(lang);
    if (!language) continue;
    const vocab = allVocab(language).find((item) => item.id === vocabId);
    if (vocab) cards.push({ lang, vocab });
  }
  return cards;
}

export function dueStudyCards(
  progress: Progress,
  lang?: string,
  limit = 20
): StudyCard[] {
  const keys = dueCardKeys(progress).filter((key) =>
    lang ? key.startsWith(`${lang}:`) : true
  );
  return resolveKeys(keys.slice(0, limit));
}

export function seenStudyCards(
  progress: Progress,
  lang?: string,
  limit = 30
): StudyCard[] {
  const keys: string[] = [];
  for (const [code, entry] of Object.entries(progress.languages)) {
    if (lang && code !== lang) continue;
    for (const [vocabId, card] of Object.entries(entry.cards)) {
      if (card.seen > 0) keys.push(`${code}:${vocabId}`);
    }
  }
  return resolveKeys(keys.slice(0, limit));
}

export function courseStudyCards(
  lang: string,
  limit = 30,
  includeUnseen = true,
  progress?: Progress
): StudyCard[] {
  const language = getLanguage(lang);
  if (!language) return [];
  const items = allVocab(language);
  const filtered =
    includeUnseen || !progress
      ? items
      : items.filter((item) => progress.languages[lang]?.cards?.[item.id]?.seen);
  return filtered.slice(0, limit).map((vocab) => ({ lang, vocab }));
}

export function favoriteStudyCards(
  progress: Progress,
  lang?: string,
  limit = 30
): StudyCard[] {
  const keys = progress.favorites.filter((key) =>
    lang ? key.startsWith(`${lang}:`) : true
  );
  return resolveKeys(keys.slice(0, limit));
}

export function reviewedToday(progress: Progress): number {
  let count = 0;
  for (const entry of Object.values(progress.languages)) {
    for (const card of Object.values(entry.cards)) {
      if (card.lastSeen === todayKey()) count += 1;
    }
  }
  return count;
}
