import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import {
  addXp,
  applyCardResult,
  checkAchievements,
  completeLesson as applyCompleteLesson,
  createEmptyProgress,
  toggleFavorite as applyToggleFavorite,
  type Progress,
} from "./data";

export type CompleteLessonInput = {
  lang: string;
  lessonId: string;
  correct: number;
  total: number;
  xp: number;
  results: { vocabId: string; correct: boolean }[];
};

type ProgressContextValue = {
  progress: Progress;
  hydrated: boolean;
  completeLesson: (input: CompleteLessonInput) => void;
  reviewCard: (
    lang: string,
    vocabId: string,
    correct: boolean,
    boxOverride?: number
  ) => void;
  toggleFavorite: (key: string) => void;
  updateGoal: (goal: number) => void;
  updateName: (name: string) => void;
  updateSettings: (settings: Partial<Progress["settings"]>) => void;
  resetProgress: () => void;
};

const PROGRESS_KEY = "lingua.mobile.progress.v1";
const ProgressContext = createContext<ProgressContextValue | null>(null);

function normalize(raw: string): Progress | null {
  try {
    const parsed = JSON.parse(raw) as Partial<Progress> | null;
    if (!parsed || parsed.version !== 1) return null;
    const empty = createEmptyProgress();
    return {
      ...empty,
      ...parsed,
      streak: { ...empty.streak, ...parsed.streak },
      daily: { ...empty.daily, ...parsed.daily },
      settings: { ...empty.settings, ...parsed.settings },
      languages: Object.fromEntries(
        Object.entries(parsed.languages ?? {}).map(([code, entry]) => [
          code,
          { lessons: entry?.lessons ?? {}, cards: entry?.cards ?? {} },
        ])
      ),
      favorites: parsed.favorites ?? [],
      achievements: parsed.achievements ?? [],
      history: parsed.history ?? {},
    };
  } catch {
    return null;
  }
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => createEmptyProgress());
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PROGRESS_KEY)
      .then((stored) => {
        if (!mounted) return;
        const parsed = stored ? normalize(stored) : null;
        if (parsed) setProgress(parsed);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!mounted) return;
        setHydrated(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    const timer = setTimeout(() => {
      AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(progress)).catch(
        () => undefined
      );
    }, 180);
    return () => clearTimeout(timer);
  }, [progress, hydrated]);

  const completeLesson = useCallback((input: CompleteLessonInput) => {
    setProgress((current) => applyCompleteLesson(current, input));
  }, []);

  const reviewCard = useCallback(
    (lang: string, vocabId: string, correct: boolean, boxOverride?: number) => {
      setProgress((current) => {
        let next = applyCardResult(current, lang, vocabId, correct, boxOverride);
        next = addXp(next, correct ? 4 : 1);
        next.achievements = checkAchievements(next);
        return next;
      });
    },
    []
  );

  const toggleFavorite = useCallback((key: string) => {
    setProgress((current) => applyToggleFavorite(current, key));
  }, []);

  const updateGoal = useCallback((goal: number) => {
    setProgress((current) => ({ ...current, goal }));
  }, []);

  const updateName = useCallback((name: string) => {
    setProgress((current) => ({ ...current, name: name.trim().slice(0, 40) }));
  }, []);

  const updateSettings = useCallback(
    (settings: Partial<Progress["settings"]>) => {
      setProgress((current) => ({
        ...current,
        settings: { ...current.settings, ...settings },
      }));
    },
    []
  );

  const resetProgress = useCallback(() => {
    const empty = createEmptyProgress();
    setProgress(empty);
    AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(empty)).catch(
      () => undefined
    );
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      completeLesson,
      reviewCard,
      toggleFavorite,
      updateGoal,
      updateName,
      updateSettings,
      resetProgress,
    }),
    [
      progress,
      hydrated,
      completeLesson,
      reviewCard,
      toggleFavorite,
      updateGoal,
      updateName,
      updateSettings,
      resetProgress,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return context;
}
