import assert from "node:assert/strict";
import {
  allVocab,
  getLesson,
  languages,
  totalLessons,
  totalPhrases,
} from "../src/lib/content/index";
import {
  buildExercises,
  buildLessonExercises,
  buildQuiz,
  isAnswerCorrect,
} from "../src/lib/exercises";
import {
  addXp,
  completeLesson,
  createEmptyProgress,
  dueCardKeys,
  mergeProgress,
} from "../src/lib/progress";
import { dueStudyCards, seenStudyCards } from "../src/lib/study";
import { addDays, normalizeAnswer, todayKey } from "../src/lib/utils";

let checks = 0;
function ok(condition: unknown, message: string) {
  assert.ok(condition, message);
  checks += 1;
}

ok(languages.length === 13, "expected thirteen languages");
ok(totalLessons === 231, "expected 231 lessons");
ok(totalPhrases === 1573, "expected 1573 words and phrases");
ok(new Set(languages.map((language) => language.code)).size === 13, "unique language codes");
for (const code of ["es", "fr", "de", "it", "pt", "ja", "ko", "zh", "hi", "ar", "sw", "tw", "en"]) {
  ok(languages.some((language) => language.code === code), `course missing: ${code}`);
}

for (const language of languages) {
  ok(
    language.lessons.length === (language.code === "en" ? 15 : 18),
    `${language.code}: full A1–C2 path`
  );
  ok(language.script.chars.length >= 8, `${language.code}: script guide`);
  ok(language.facts.length >= 3, `${language.code}: cultural facts`);
  ok(language.tagline.length > 10, `${language.code}: tagline`);
  ok(language.description.length > 80, `${language.code}: description`);
  ok(language.ttsLocale.includes("-"), `${language.code}: TTS locale`);
  ok(language.script.chars.every((char) => char.char && char.name && char.sound), `${language.code}: script entries complete`);
  const vocab = allVocab(language);
  const ids = new Set(vocab.map((item) => item.id));
  ok(ids.size === vocab.length, `${language.code}: unique vocab ids`);
  ok(
    new Set(vocab.map((item) => normalizeAnswer(item.target))).size === vocab.length,
    `${language.code}: unique target strings`
  );
  ok(
    new Set(vocab.map((item) => normalizeAnswer(item.english))).size === vocab.length,
    `${language.code}: unique glosses`
  );
  ok(vocab.length >= 100, `${language.code}: at least 100 words`);

  const levels = ["A1", "A2", "B1", "B2", "C1", "C2"] as const;
  for (const level of levels) {
    const count = language.lessons.filter((lesson) => lesson.level === level).length;
    ok(
      language.code === "en" && level === "A1" ? count === 0 : count === 3,
      `${language.code}: three ${level} lessons`
    );
  }

  for (const lesson of language.lessons) {
    ok(lesson.vocab.length >= 6, `${language.code}/${lesson.id}: enough words`);
    ok(Boolean(lesson.level), `${language.code}/${lesson.id}: level assigned`);
    ok(lesson.unit >= 1 && lesson.unit <= 6, `${language.code}/${lesson.id}: unit in range`);
    const exercises = buildLessonExercises(language, lesson);
    ok(
      exercises.length === lesson.vocab.length,
      `${language.code}/${lesson.id}: one exercise per word`
    );
    ok(
      exercises.every((exercise) => lesson.vocab.some((v) => v.id === exercise.vocabId)),
      `${language.code}/${lesson.id}: exercises map to lesson words`
    );
    for (const exercise of exercises) {
      ok(isAnswerCorrect(exercise, exercise.answer), `${exercise.id}: answer accepted`);
      if (exercise.kind === "choice" || exercise.kind === "listen") {
        ok((exercise.options ?? []).length === 4, `${exercise.id}: four options`);
        ok(
          (exercise.options ?? []).includes(exercise.answer),
          `${exercise.id}: answer in options`
        );
        ok(
          new Set(exercise.options).size === 4,
          `${exercise.id}: options are unique`
        );
        const wrong = exercise.options?.find((option) => option !== exercise.answer);
        if (wrong) ok(!isAnswerCorrect(exercise, wrong),`${exercise.id}: distractor rejected`);
      }
      if (exercise.kind === "build") {
        ok((exercise.tokens ?? []).length >= 3, `${exercise.id}: build bank`);
        ok(
          exercise.solutionTokens?.every((token) => exercise.tokens?.includes(token)),
          `${exercise.id}: solution tokens present`
        );
      }
      if (exercise.kind === "type") {
        ok(!isAnswerCorrect(exercise, "definitelywrong"), `${exercise.id}: wrong typing rejected`);
        if (exercise.accept && exercise.accept.length > 1) {
          ok(
            isAnswerCorrect(exercise, exercise.accept[1]),
            `${exercise.id}: romanization accepted`
          );
        }
      }
    }

    // Determinism: same seed yields the same session.
    const a = buildLessonExercises(language, lesson, 0);
    const b = buildLessonExercises(language, lesson, 0);
    ok(
      JSON.stringify(a) === JSON.stringify(b),
      `${language.code}/${lesson.id}: deterministic exercises`
    );

    const quiz = buildQuiz(language, lesson.vocab, "seed", 8);
    ok(quiz.length === Math.min(8, lesson.vocab.length), `${language.code}/${lesson.id}: quiz length`);
    for (const question of quiz) {
      ok(question.options.length === 4, `${question.id}: quiz options`);
      ok(question.options.includes(question.answer), `${question.id}: quiz answer`);
    }
  }
}

// Normalization
ok(normalizeAnswer("¿Cómo estás?") === "como estas", "accents & punctuation");
ok(normalizeAnswer("Ɛte sɛn?") === "ete sen", "ɛ/ɔ folding");
ok(normalizeAnswer("こんにちは。") === "こんにちは", "Japanese punctuation");
ok(normalizeAnswer("  MAÑANA  ") === "manana", "case & spacing");
ok(normalizeAnswer("ma'a as-salama") === "maa as salama", "apostrophes & hyphens");
ok(normalizeAnswer("heiße") === "heisse", "German eszett folding");
ok(normalizeAnswer("Kitchen") === normalizeAnswer("kitchen"), "English case folding");

// English word-power mode
const english = languages.find((language) => language.code === "en")!;
ok(english.mode === "vocabulary", "English uses vocabulary mode");
const englishExercises = buildLessonExercises(english, english.lessons[0]);
ok(
  englishExercises.some(
    (exercise) => exercise.instruction === "Which word matches this meaning?"
  ),
  "English meaning-matching instruction"
);
ok(
  englishExercises.some((exercise) => exercise.instruction === "Type the word or phrase"),
  "English typing instruction"
);
ok(
  englishExercises.every((exercise) => !exercise.instruction.includes("How do you say this in English")),
  "English has no translation-to-itself prompts"
);

// Spaced repetition / progress
let progress = createEmptyProgress();
const spanish = languages.find((language) => language.code === "es")!;
progress = completeLesson(progress, {
  lang: "es",
  lessonId: "greetings",
  correct: 8,
  total: 9,
  xp: 105,
  results: spanish.lessons[0].vocab.map((item, index) => ({
    vocabId: item.id,
    correct: index !== 0,
  })),
});
ok(progress.xp === 105, "lesson XP recorded");
ok(progress.streak.count === 1, "streak starts");
ok(progress.streak.last === todayKey(), "streak date");
ok(progress.achievements.includes("first-step"), "first-step achievement");
ok(progress.achievements.includes("xp-100"), "xp achievement");
ok(progress.lastLesson?.lessonId === "greetings", "last lesson saved");
ok(
  Object.keys(progress.languages.es.lessons).length === 1,
  "lesson record saved"
);
ok(dueCardKeys(progress).length >= 1, "missed card is due today");
ok(dueStudyCards(progress, "es").length === 1, "due study card resolves");
ok(seenStudyCards(progress, "es").length === 9, "seen cards resolve");

// Studying again the same day keeps the streak at 1
progress = addXp(progress, 25);
ok(progress.streak.count === 1, "same-day streak stable");
const nextDay = createEmptyProgress();
nextDay.streak = { count: 4, last: addDays(todayKey(), -1), best: 6 };
const nextDayProgress = addXp(nextDay, 10);
ok(nextDayProgress.streak.count === 5, "consecutive day increments");
nextDay.streak = { count: 4, last: addDays(todayKey(), -5), best: 6 };
ok(addXp(nextDay, 10).streak.count === 1, "gap resets streak");

// Merging with an empty remote (new account) must not crash or lose progress.
const merged = mergeProgress(progress, createEmptyProgress());
ok(merged.xp >= 105, "merge keeps local XP");
ok(Object.keys(merged.languages.es.cards).length === 9, "merge keeps cards");
ok(merged.settings.theme === progress.settings.theme, "merge keeps settings");

// Every lesson route is resolvable
for (const language of languages) {
  for (const lesson of language.lessons) {
    ok(Boolean(getLesson(language.code, lesson.id)), `${language.code}/${lesson.id}: route`);
  }
}

console.log(`✓ ${checks} content, exercise and scheduling checks passed`);
