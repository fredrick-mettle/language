"use client";

import type { User } from "@supabase/supabase-js";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import {
  ACHIEVEMENT_LIST,
  addXp,
  applyCardResult,
  checkAchievements,
  completeLesson as applyLesson,
  createEmptyProgress,
  mergeProgress,
  toggleFavorite as toggleFavoriteIn,
  type Progress,
} from "@/lib/progress";
import {
  cloudEnabled,
  loadRemoteProfile,
  saveRemoteProfile,
  supabase,
} from "@/lib/supabase";

const STORAGE_KEY = "lingua.progress.v1";

type SyncState = "guest" | "syncing" | "synced" | "error";

type LessonCompletion = {
  lang: string;
  lessonId: string;
  correct: number;
  total: number;
  xp: number;
  results: { vocabId: string; correct: boolean }[];
};

type Toast = { id: number; title: string; description: string; icon: string };

type ProgressContextValue = {
  progress: Progress;
  hydrated: boolean;
  user: User | null;
  cloud: boolean;
  syncState: SyncState;
  syncError: string | null;
  completeLesson: (input: LessonCompletion) => void;
  rateCard: (lang: string, vocabId: string, correct: boolean, box?: number) => void;
  awardXp: (amount: number) => void;
  setGoal: (goal: number) => void;
  setName: (name: string) => void;
  updateSettings: (settings: Partial<Progress["settings"]>) => void;
  toggleFavorite: (key: string) => void;
  resetProgress: () => void;
  signOut: () => Promise<void>;
};

const ProgressContext = createContext<ProgressContextValue | null>(null);

function normalizeProgress(raw: unknown): Progress {
  const base = createEmptyProgress();
  if (!raw || typeof raw !== "object") return base;
  const value = raw as Partial<Progress>;
  return {
    ...base,
    ...value,
    version: 1,
    streak: { ...base.streak, ...(value.streak ?? {}) },
    daily: { ...base.daily, ...(value.daily ?? {}) },
    settings: { ...base.settings, ...(value.settings ?? {}) },
    languages:
      value.languages && typeof value.languages === "object"
        ? Object.fromEntries(
            Object.entries(value.languages).map(([code, entry]) => [
              code,
              {
                lessons: entry?.lessons ?? {},
                cards: entry?.cards ?? {},
              },
            ])
          )
        : {},
    favorites: Array.isArray(value.favorites) ? value.favorites : [],
    achievements: Array.isArray(value.achievements) ? value.achievements : [],
    history: value.history && typeof value.history === "object" ? value.history : {},
    goal: typeof value.goal === "number" ? value.goal : base.goal,
    xp: typeof value.xp === "number" ? value.xp : 0,
  };
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(createEmptyProgress);
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [syncState, setSyncState] = useState<SyncState>("guest");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const progressRef = useRef<Progress>(progress);
  const toastCounter = useRef(0);

  const showToast = useCallback((toast: Omit<Toast, "id">) => {
    const id = ++toastCounter.current;
    setToasts((current) => [...current, { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((current) => current.filter((item) => item.id !== id));
    }, 4200);
  }, []);

  const commit = useCallback((updater: (current: Progress) => Progress) => {
    const next = updater(progressRef.current);
    progressRef.current = next;
    setProgress(next);
  }, []);

  // Load local progress on mount.
  useEffect(() => {
    let loaded = createEmptyProgress();
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) loaded = normalizeProgress(JSON.parse(raw));
    } catch {
      loaded = createEmptyProgress();
    }
    progressRef.current = loaded;
    setProgress(loaded);
    setHydrated(true);
  }, []);

  // Persist to localStorage.
  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // storage may be unavailable (private mode); the app still works in-memory
    }
  }, [progress, hydrated]);

  // Apply theme to <html>.
  useEffect(() => {
    if (!hydrated) return;
    const theme = progress.settings.theme;
    document.documentElement.dataset.theme = theme;
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((meta) => {
        meta.setAttribute("content", theme === "light" ? "#f6f4ed" : "#0a0b0f");
      });
  }, [progress.settings.theme, hydrated]);

  const handleSignedIn = useCallback(
    async (nextUser: User) => {
      setUser(nextUser);
      setSyncState("syncing");
      setSyncError(null);
      try {
        const remote = await loadRemoteProfile(nextUser.id);
        const current = progressRef.current;
        const merged = remote
          ? mergeProgress(current, normalizeProgress(remote.progress))
          : current;
        const withName =
          merged.name || remote?.displayName
            ? { ...merged, name: merged.name || remote?.displayName || "" }
            : merged;
        progressRef.current = withName;
        setProgress(withName);
        await saveRemoteProfile(nextUser.id, withName);
        setSyncState("synced");
      } catch (error) {
        setSyncState("error");
        setSyncError(
          error instanceof Error
            ? error.message
            : "Could not reach the cloud. Your progress is still saved on this device."
        );
      }
    },
    []
  );

  // Auth session wiring.
  useEffect(() => {
    if (!supabase) return;
    let active = true;
    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!active) return;
        const sessionUser = data.session?.user ?? null;
        if (sessionUser) void handleSignedIn(sessionUser);
        else setSyncState("guest");
      })
      .catch(() => {
        if (active) setSyncState("guest");
      });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!active) return;
        if (event === "SIGNED_OUT") {
          setUser(null);
          setSyncState("guest");
          setSyncError(null);
        } else if (event === "SIGNED_IN" && session?.user) {
          void handleSignedIn(session.user);
        }
      }
    );

    return () => {
      active = false;
      subscription.subscription.unsubscribe();
    };
  }, [handleSignedIn]);

  // Debounced cloud save.
  useEffect(() => {
    if (!hydrated || !user) return;
    const timer = window.setTimeout(async () => {
      setSyncState("syncing");
      try {
        await saveRemoteProfile(user.id, progressRef.current);
        setSyncState("synced");
        setSyncError(null);
      } catch (error) {
        setSyncState("error");
        setSyncError(
          error instanceof Error ? error.message : "Could not sync your progress."
        );
      }
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [progress, user, hydrated]);

  const celebrate = useCallback(
    (before: string[], after: string[]) => {
      const fresh = after.filter((id) => !before.includes(id));
      for (const id of fresh) {
        const achievement = ACHIEVEMENT_LIST.find((item) => item.id === id);
        if (achievement) {
          showToast({
            title: achievement.title,
            description: achievement.description,
            icon: achievement.icon,
          });
        }
      }
    },
    [showToast]
  );

  const completeLesson = useCallback(
    (input: LessonCompletion) => {
      commit((current) => {
        const next = applyLesson(current, input);
        celebrate(current.achievements, next.achievements);
        return next;
      });
    },
    [celebrate, commit]
  );

  const rateCard = useCallback(
    (lang: string, vocabId: string, correct: boolean, box?: number) => {
      commit((current) => {
        const next = applyCardResult(current, lang, vocabId, correct, box);
        return { ...next, achievements: checkAchievements(next) };
      });
    },
    [commit]
  );

  const awardXp = useCallback(
    (amount: number) => {
      commit((current) => {
        const next = addXp(current, amount);
        const withAchievements = {
          ...next,
          achievements: checkAchievements(next),
        };
        celebrate(current.achievements, withAchievements.achievements);
        return withAchievements;
      });
    },
    [celebrate, commit]
  );

  const setGoal = useCallback(
    (goal: number) => {
      commit((current) => ({
        ...current,
        goal: Math.min(120, Math.max(10, Math.round(goal))),
      }));
    },
    [commit]
  );

  const setName = useCallback(
    (name: string) => {
      commit((current) => ({ ...current, name: name.slice(0, 40) }));
    },
    [commit]
  );

  const updateSettings = useCallback(
    (settings: Partial<Progress["settings"]>) => {
      commit((current) => ({
        ...current,
        settings: { ...current.settings, ...settings },
      }));
    },
    [commit]
  );

  const toggleFavorite = useCallback(
    (key: string) => {
      commit((current) => toggleFavoriteIn(current, key));
    },
    [commit]
  );

  const resetProgress = useCallback(() => {
    const current = progressRef.current;
    const fresh = normalizeProgress({
      ...createEmptyProgress(),
      name: current.name,
      goal: current.goal,
      settings: current.settings,
    });
    progressRef.current = fresh;
    setProgress(fresh);
    showToast({
      title: "Fresh start",
      description: "Your progress has been cleared on this device.",
      icon: "🌱",
    });
  }, [showToast]);

  const signOut = useCallback(async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setSyncState("guest");
  }, []);

  const value = useMemo<ProgressContextValue>(
    () => ({
      progress,
      hydrated,
      user,
      cloud: cloudEnabled,
      syncState,
      syncError,
      completeLesson,
      rateCard,
      awardXp,
      setGoal,
      setName,
      updateSettings,
      toggleFavorite,
      resetProgress,
      signOut,
    }),
    [
      progress,
      hydrated,
      user,
      syncState,
      syncError,
      completeLesson,
      rateCard,
      awardXp,
      setGoal,
      setName,
      updateSettings,
      toggleFavorite,
      resetProgress,
      signOut,
    ]
  );

  return (
    <ProgressContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-0 bottom-5 z-[80] flex flex-col items-center gap-2 px-4">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className="pop-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-2xl border border-line-strong bg-surface px-4 py-3 shadow-2xl"
          >
            <span className="grid size-10 shrink-0 place-items-center rounded-xl bg-brand/15 text-xl">
              {toast.icon}
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold">{toast.title}</p>
              <p className="truncate text-xs text-muted">{toast.description}</p>
            </div>
          </div>
        ))}
      </div>
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const context = useContext(ProgressContext);
  if (!context) {
    throw new Error("useProgress must be used inside ProgressProvider");
  }
  return context;
}
