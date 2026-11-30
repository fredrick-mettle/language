/**
 * Single shared core with the web app.
 *
 * These modules are deliberately framework-free: no window/document/Next.js
 * imports. Metro is configured to watch ../src so we do not duplicate the 308
 * lessons and 2,035 phrases inside the mobile bundle source tree.
 */
export * from "../../src/lib/content";
export * from "../../src/lib/progress";
export * from "../../src/lib/study";
export {
  buildLessonExercises,
  isAnswerCorrect,
  type Exercise,
  type ExerciseKind,
} from "../../src/lib/exercises";
export {
  daysBetween,
  greeting,
  levelInfo,
  normalizeAnswer,
  pluralize,
  relativeDate,
  todayKey,
} from "../../src/lib/utils";
