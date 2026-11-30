import type { Language, Lesson, Vocab } from "./content";
import { allVocab } from "./content";
import { hashString, mulberry32, normalizeAnswer, shuffle } from "./utils";

export type ExerciseKind = "choice" | "listen" | "type" | "build";

export type Exercise = {
  id: string;
  kind: ExerciseKind;
  vocabId: string;
  instruction: string;
  prompt: string;
  promptRoman?: string;
  audioText?: string;
  answer: string;
  options?: string[];
  optionRomans?: Record<string, string>;
  direction?: "t2e" | "e2t";
  hint?: string;
  accept?: string[];
  tokens?: string[];
  solutionTokens?: string[];
};

function romanVariants(roman: string): string[] {
  const variants = new Set<string>([roman]);
  variants.add(roman.normalize("NFD").replace(/[\u0300-\u036f]/g, ""));
  const swaps: [string, string][] = [
    ["ō", "ou"], ["ō", "o"], ["ū", "uu"], ["ū", "u"],
    ["ā", "aa"], ["ā", "a"], ["ē", "ee"], ["ē", "e"], ["ī", "ii"], ["ī", "i"],
  ];
  for (const [from, to] of swaps) {
    if (roman.includes(from)) variants.add(roman.split(from).join(to));
  }
  return [...variants];
}

function uniqBy<T>(items: T[], getKey: (item: T) => string): T[] {
  const seen = new Set<string>();
  return items.filter((item) => {
    const key = getKey(item);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function pickDistractors(
  pool: Vocab[],
  item: Vocab,
  field: "english" | "target",
  count: number,
  random: () => number
): Vocab[] {
  const candidates = pool.filter(
    (candidate) =>
      candidate.id !== item.id &&
      normalizeAnswer(candidate[field]) !== normalizeAnswer(item[field])
  );
  const sameCategory = candidates.filter((candidate) => candidate.category === item.category);
  const otherCategories = candidates.filter((candidate) => candidate.category !== item.category);
  const ordered = [
    ...shuffle(sameCategory, random),
    ...shuffle(otherCategories, random),
  ];
  return uniqBy(ordered, (candidate) => normalizeAnswer(candidate[field])).slice(0, count);
}

function canBuild(item: Vocab): boolean {
  if (!/\s/.test(item.target)) return false;
  if (/…|\.\.\./.test(item.target)) return false;
  const tokens = item.target.split(/\s+/).filter(Boolean);
  return tokens.length >= 2 && tokens.length <= 5;
}

function makeBuildTokens(
  item: Vocab,
  pool: Vocab[],
  random: () => number
): { tokens: string[]; solutionTokens: string[] } {
  const solutionTokens = item.target.split(/\s+/).filter(Boolean);
  const solutionSet = new Set(solutionTokens.map((token) => normalizeAnswer(token)));
  const extras: string[] = [];
  const candidates = shuffle(pool.filter((candidate) => candidate.id !== item.id), random);
  for (const candidate of candidates) {
    if (!/\s/.test(candidate.target)) continue;
    for (const token of candidate.target.split(/\s+/)) {
      if (!token || /…|\.\.\./.test(token)) continue;
      if (solutionSet.has(normalizeAnswer(token))) continue;
      if (extras.some((extra) => normalizeAnswer(extra) === normalizeAnswer(token))) continue;
      extras.push(token);
      if (extras.length >= 2) break;
    }
    if (extras.length >= 2) break;
  }
  return {
    solutionTokens,
    tokens: shuffle([...solutionTokens, ...extras], random),
  };
}

export function buildExercises(
  language: Language,
  items: Vocab[],
  seed: string
): Exercise[] {
  const pool = allVocab(language);
  const random = mulberry32(hashString(seed));
  const vocabularyMode = language.mode === "vocabulary";
  const exercises: Exercise[] = [];

  items.forEach((item, index) => {
    const step = index % 5;
    const baseId = `${language.code}-${item.id}-${index}`;

    if (step === 0) {
      const distractors = pickDistractors(pool, item, "english", 3, random);
      const options = shuffle(
        [item, ...distractors].map((candidate) => candidate.english),
        random
      );
      exercises.push({
        id: baseId,
        kind: "choice",
        direction: "t2e",
        vocabId: item.id,
        instruction: "What does this mean?",
        prompt: item.target,
        promptRoman: item.roman,
        audioText: item.target,
        answer: item.english,
        options,
        hint: item.note,
      });
      return;
    }

    if (step === 1) {
      const distractors = pickDistractors(pool, item, "target", 3, random);
      const optionItems = shuffle([item, ...distractors], random);
      exercises.push({
        id: baseId,
        kind: "listen",
        direction: "t2e",
        vocabId: item.id,
        instruction: "Listen. Which phrase did you hear?",
        prompt: "",
        audioText: item.target,
        answer: item.target,
        options: optionItems.map((candidate) => candidate.target),
        optionRomans: Object.fromEntries(
          optionItems
            .filter((candidate) => candidate.roman)
            .map((candidate) => [candidate.target, candidate.roman as string])
        ),
      });
      return;
    }

    if (step === 2) {
      exercises.push({
        id: baseId,
        kind: "type",
        direction: "e2t",
        vocabId: item.id,
        instruction: vocabularyMode
          ? "Type the word or phrase"
          : `Type it in ${language.name}`,
        prompt: item.english,
        answer: item.target,
        hint: item.roman ?? item.note,
        accept: [item.target, ...(item.roman ? romanVariants(item.roman) : [])],
      });
      return;
    }

    if (step === 3) {
      const distractors = pickDistractors(pool, item, "target", 3, random);
      const optionItems = shuffle([item, ...distractors], random);
      exercises.push({
        id: baseId,
        kind: "choice",
        direction: "e2t",
        vocabId: item.id,
        instruction: vocabularyMode
          ? "Which word matches this meaning?"
          : `How do you say this in ${language.name}?`,
        prompt: item.english,
        audioText: undefined,
        answer: item.target,
        options: optionItems.map((candidate) => candidate.target),
        optionRomans: Object.fromEntries(
          optionItems
            .filter((candidate) => candidate.roman)
            .map((candidate) => [candidate.target, candidate.roman as string])
        ),
        hint: item.note,
      });
      return;
    }

    if (canBuild(item)) {
      const { tokens, solutionTokens } = makeBuildTokens(item, pool, random);
      exercises.push({
        id: baseId,
        kind: "build",
        direction: "e2t",
        vocabId: item.id,
        instruction: vocabularyMode
          ? "Build the phrase that fits"
          : `Build the phrase in ${language.name}`,
        prompt: item.english,
        answer: item.target,
        solutionTokens,
        tokens,
        hint: item.roman ?? item.note,
      });
      return;
    }

    exercises.push({
      id: baseId,
      kind: "type",
      direction: "e2t",
      vocabId: item.id,
      instruction: `Type it in ${language.name}`,
      prompt: item.english,
      answer: item.target,
      hint: item.roman ?? item.note,
      accept: [item.target, ...(item.roman ? romanVariants(item.roman) : [])],
    });
  });

  return exercises;
}

export function buildLessonExercises(
  language: Language,
  lesson: Lesson,
  seedOffset = 0
): Exercise[] {
  return buildExercises(
    language,
    lesson.vocab,
    `${language.code}:${lesson.id}:${seedOffset}`
  );
}

export function isAnswerCorrect(exercise: Exercise, response: string): boolean {
  const normalized = normalizeAnswer(response);
  if (!normalized) return false;

  if (exercise.kind === "choice" || exercise.kind === "listen") {
    return normalized === normalizeAnswer(exercise.answer);
  }

  if (exercise.kind === "build") {
    return normalized === normalizeAnswer(exercise.solutionTokens?.join(" ") ?? exercise.answer);
  }

  const accepted = new Set<string>(
    (exercise.accept ?? [exercise.answer]).map((answer) => normalizeAnswer(answer))
  );
  accepted.add(normalizeAnswer(exercise.answer));
  return accepted.has(normalized);
}

export function shuffleOptions<T>(items: T[], seed: string): T[] {
  return shuffle(items, mulberry32(hashString(seed)));
}

export type QuizQuestion = {
  id: string;
  vocabId: string;
  direction: "t2e" | "e2t";
  prompt: string;
  promptRoman?: string;
  audioText?: string;
  options: string[];
  optionRomans?: Record<string, string>;
  answer: string;
};

export function buildQuiz(
  language: Language,
  items: Vocab[],
  seed: string,
  count = 10
): QuizQuestion[] {
  const pool = allVocab(language);
  const random = mulberry32(hashString(`quiz:${seed}`));
  const chosen = shuffle(items, random).slice(0, count);
  return chosen.map((item, index) => {
    const direction = index % 2 === 0 ? "t2e" : "e2t";
    const distractors = pickDistractors(
      pool,
      item,
      direction === "t2e" ? "english" : "target",
      3,
      random
    );
    const optionItems = shuffle([item, ...distractors], random);
    return {
      id: `${language.code}:${item.id}:${index}`,
      vocabId: item.id,
      direction,
      prompt: direction === "t2e" ? item.target : item.english,
      promptRoman: direction === "t2e" ? item.roman : undefined,
      audioText: direction === "t2e" ? item.target : undefined,
      answer: direction === "t2e" ? item.english : item.target,
      options: optionItems.map((candidate) =>
        direction === "t2e" ? candidate.english : candidate.target
      ),
      optionRomans: Object.fromEntries(
        optionItems
          .filter((candidate) => candidate.roman)
          .map((candidate) => [candidate.target, candidate.roman as string])
      ),
    };
  });
}
