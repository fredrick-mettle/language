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

export type CEFR = "A1" | "A2" | "B1" | "B2" | "C1" | "C2";

export type Lesson = {
  id: string;
  title: string;
  description: string;
  /** 1 = A1, 2 = A2, ... 6 = C2. Assigned by the course builder. */
  unit: number;
  /** CEFR level. Optional on legacy course files; normalized in the registry. */
  level?: CEFR;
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
  facts: string[];
  script: ScriptInfo;
  lessons: Lesson[];
};

export type LevelInfo = {
  code: CEFR;
  title: string;
  subtitle: string;
  icon: string;
  /** Short promise used on cards and in the lesson header. */
  blurb: string;
};

export const LEVELS: Record<CEFR, LevelInfo> = {
  A1: {
    code: "A1",
    title: "Beginner",
    subtitle: "First words, numbers and survival phrases",
    icon: "🌱",
    blurb: "You can greet people, count and order the basics.",
  },
  A2: {
    code: "A2",
    title: "Elementary",
    subtitle: "Everyday situations and simple opinions",
    icon: "☕",
    blurb: "You can handle food, travel and short conversations.",
  },
  B1: {
    code: "B1",
    title: "Intermediate",
    subtitle: "Feelings, plans and longer stories",
    icon: "🧭",
    blurb: "You can explain what you think, plan and remember.",
  },
  B2: {
    code: "B2",
    title: "Upper intermediate",
    subtitle: "Work, health and the world around you",
    icon: "💼",
    blurb: "You can work, argue and handle real-life problems.",
  },
  C1: {
    code: "C1",
    title: "Advanced",
    subtitle: "Debate, register and nuance",
    icon: "🎓",
    blurb: "You can shift register, hedge and hold your ground.",
  },
  C2: {
    code: "C2",
    title: "Mastery",
    subtitle: "Rhetoric, negotiation and precision",
    icon: "🏛️",
    blurb: "You can persuade, negotiate and choose the exact word.",
  },
};

export const LEVEL_ORDER: CEFR[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

export function lessonLevel(lesson: Lesson): CEFR {
  return lesson.level ?? "A1";
}

export function levelRange(lessons: Lesson[]): string {
  if (lessons.length === 0) return "A1";
  const sorted = [...lessons].sort(
    (a, b) => LEVEL_ORDER.indexOf(lessonLevel(a)) - LEVEL_ORDER.indexOf(lessonLevel(b))
  );
  const first = lessonLevel(sorted[0]);
  const last = lessonLevel(sorted[sorted.length - 1]);
  return first === last ? first : `${first}–${last}`;
}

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
