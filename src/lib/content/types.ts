export type VocabCategory =
  | "essentials"
  | "politeness"
  | "numbers"
  | "food"
  | "travel"
  | "people"
  | "verbs"
  | "adjectives"
  | "idioms"
  | "connectors";

export type Vocab = {
  id: string;
  target: string;
  /** Romanization / pronunciation help for non-Latin scripts */
  roman?: string;
  english: string;
  category: VocabCategory;
  note?: string;
};

export type LessonTip = {
  title: string;
  body: string;
  examples?: { target: string; english: string; roman?: string }[];
};

export type Lesson = {
  id: string;
  title: string;
  description: string;
  unit: 1 | 2 | 3;
  icon: string;
  tip: LessonTip;
  vocab: Vocab[];
};

export type ScriptChar = {
  char: string;
  name: string;
  sound: string;
  example?: string;
};

export type ScriptInfo = {
  name: string;
  direction: "ltr" | "rtl";
  intro: string;
  chars: ScriptChar[];
};

export type Language = {
  code: string;
  name: string;
  nativeName: string;
  monogram: string;
  flag: string;
  ttsLocale: string;
  /** Best-effort TTS note shown in the UI when a voice may not exist */
  ttsFallback?: string;
  accent: { from: string; to: string };
  tagline: string;
  description: string;
  speakers: string;
  family: string;
  region: string;
  difficulty: "Easy" | "Moderate" | "Challenging";
  /**
   * "vocabulary" is used for the English word-power course, where the gloss is
   * a definition rather than a translation into another language.
   */
  mode?: "translation" | "vocabulary";
  /** Optional per-course unit headings (English uses its own word-craft units). */
  units?: Record<1 | 2 | 3, { title: string; subtitle: string; icon: string }>;
  facts: string[];
  script: ScriptInfo;
  lessons: Lesson[];
};

export const UNITS: Record<
  1 | 2 | 3,
  { title: string; subtitle: string; icon: string }
> = {
  1: { title: "Foundations", subtitle: "First words and good manners", icon: "🌱" },
  2: { title: "Everyday life", subtitle: "Numbers, food and drink", icon: "☕" },
  3: { title: "Out in the world", subtitle: "Getting around and meeting people", icon: "🧭" },
};

export const CATEGORY_META: Record<
  VocabCategory,
  { label: string; icon: string }
> = {
  essentials: { label: "Essentials", icon: "💬" },
  politeness: { label: "Politeness", icon: "🙏" },
  numbers: { label: "Numbers", icon: "🔢" },
  food: { label: "Food & drink", icon: "🍽️" },
  travel: { label: "Getting around", icon: "🧭" },
  people: { label: "People", icon: "👥" },
  verbs: { label: "Actions", icon: "🔁" },
  adjectives: { label: "Description", icon: "🎨" },
  idioms: { label: "Idioms", icon: "🪄" },
  connectors: { label: "Linking words", icon: "🔗" },
};

export function rows(
  category: VocabCategory,
  items: Omit<Vocab, "category">[]
): Vocab[] {
  return items.map((item) => ({ ...item, category }));
}
