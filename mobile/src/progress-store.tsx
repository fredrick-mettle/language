import AsyncStorage from "@react-native-async-storage/async-storage";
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
import { AppState } from "react-native";

import {
  addXp,
  applyCardResult,
  checkAchievements,
  completeLesson as applyCompleteLesson,
  createEmptyProgress,
  mergeProgress,
  toggleFavorite as applyToggleFavorite,
  type Progress,
} from "./data";
import {
  cloudEnabled as cloudConfigured,
  loadRemoteProfile,
  saveRemoteProfile,
  supabase,
} from "./supabase";

export type CompleteLessonInput = {
  lang: string;
  lessonId: string;
  correct: number;
  total: number;
  xp: number;
  results: { vocabId: string; correct: boolean }[];
};

export type SyncState = "guest" | "syncing" | "synced" | "error";
export type SignUpResult = { needsConfirmation: boolean };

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
  user: User | null;
  cloud: boolean;
  authLoading: boolean;
  syncState: SyncState;
  syncError: string | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (email: string, password: string, name: string) => Promise<SignUpResult>;
  signOut: () => Promise<void>;
  syncNow: () => Promise<void>;
};

const PROGRESS_KEY = "lingua.mobile.progress.v1";
const ProgressContext = createContext<ProgressContextValue | null>(null);

function normalize(value: unknown): Progress | null {
  try {
    const parsed = (
      typeof value === "string" ? JSON.parse(value) : value
    ) as Partial<Progress> | null;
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

function errorMessage(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "Could not reach the cloud. Your progress is still saved on this device.";
}

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(() => createEmptyProgress());
  const [hydrated, setHydrated] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(cloudConfigured);
  const [syncState, setSyncState] = useState<SyncState>("guest");
  const [syncError, setSyncError] = useState<string | null>(null);
  const [syncReady, setSyncReady] = useState(false);
  const progressRef = useRef(progress);
  const currentUserRef = useRef<string | null>(null);

  useEffect(() => {
    progressRef.current = progress;
  }, [progress]);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(PROGRESS_KEY)
      .then((stored) => {
        if (!mounted) return;
        const parsed = stored ? normalize(stored) : null;
        if (parsed) {
          progressRef.current = parsed;
          setProgress(parsed);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setHydrated(true);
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

  const handleSignedIn = useCallback(async (nextUser: User) => {
    if (currentUserRef.current === nextUser.id) return;
    currentUserRef.current = nextUser.id;
    setUser(nextUser);
    setSyncReady(false);
    setSyncState("syncing");
    setSyncError(null);
    try {
      const remote = await loadRemoteProfile(nextUser.id);
      const remoteProgress = remote ? normalize(remote.progress) : null;
      const current = progressRef.current;
      const merged = remoteProgress ? mergeProgress(current, remoteProgress) : current;
      const withName = {
        ...merged,
        name: merged.name || remote?.displayName || "",
      };
      progressRef.current = withName;
      setProgress(withName);
      await saveRemoteProfile(nextUser.id, withName);
      setSyncReady(true);
      setSyncState("synced");
    } catch (error) {
      // Keep the local snapshot and do not overwrite the cloud copy. The user
      // can retry the merge from the account screen.
      setSyncReady(false);
      setSyncState("error");
      setSyncError(errorMessage(error));
    }
  }, []);

  // Restore the persisted session once local progress is available.
  useEffect(() => {
    if (!hydrated || !supabase) {
      if (hydrated) setAuthLoading(false);
      return;
    }
    let mounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!mounted) return;
        const sessionUser = data.session?.user ?? null;
        if (sessionUser) {
          void handleSignedIn(sessionUser);
        } else {
          setSyncState("guest");
        }
      })
      .catch(() => {
        if (mounted) setSyncState("guest");
      })
      .finally(() => {
        if (mounted) setAuthLoading(false);
      });

    const { data: subscription } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (!mounted) return;
        if (event === "SIGNED_OUT") {
          currentUserRef.current = null;
          setUser(null);
          setSyncReady(false);
          setSyncState("guest");
          setSyncError(null);
        } else if (event === "SIGNED_IN" && session?.user) {
          void handleSignedIn(session.user);
        }
      }
    );

    return () => {
      mounted = false;
      subscription.subscription.unsubscribe();
    };
  }, [hydrated, handleSignedIn]);

  // Refresh tokens while the app is in the foreground.
  useEffect(() => {
    const client = supabase;
    if (!client) return;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        client.auth.startAutoRefresh();
      } else {
        client.auth.stopAutoRefresh();
      }
    });
    return () => subscription.remove();
  }, []);

  // Debounced cloud save. The local write above always happens first.
  useEffect(() => {
    if (!hydrated || !user || !syncReady || !supabase) return;
    const timer = setTimeout(async () => {
      setSyncState("syncing");
      try {
        await saveRemoteProfile(user.id, progressRef.current);
        setSyncState("synced");
        setSyncError(null);
      } catch (error) {
        setSyncState("error");
        setSyncError(errorMessage(error));
      }
    }, 1500);
    return () => clearTimeout(timer);
  }, [progress, user, hydrated, syncReady]);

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
    progressRef.current = empty;
    setProgress(empty);
    AsyncStorage.setItem(PROGRESS_KEY, JSON.stringify(empty)).catch(
      () => undefined
    );
  }, []);

  const signIn = useCallback(
    async (email: string, password: string) => {
      if (!supabase) {
        throw new Error("Cloud sync is not configured in this build.");
      }
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (error) throw error;
      if (data.user) await handleSignedIn(data.user);
    },
    [handleSignedIn]
  );

  const signUp = useCallback(
    async (
      email: string,
      password: string,
      name: string
    ): Promise<SignUpResult> => {
      if (!supabase) {
        throw new Error("Cloud sync is not configured in this build.");
      }
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: { data: { display_name: name.trim() || undefined } },
      });
      if (error) throw error;
      if (name.trim()) {
        setProgress((current) => {
          const next = { ...current, name: name.trim().slice(0, 40) };
          progressRef.current = next;
          return next;
        });
      }
      if (data.session?.user) {
        await handleSignedIn(data.session.user);
        return { needsConfirmation: false };
      }
      return { needsConfirmation: true };
    },
    [handleSignedIn]
  );

  const signOut = useCallback(async () => {
    try {
      if (supabase) await supabase.auth.signOut();
    } catch {
      // Even if the network call fails, stop showing this account locally.
    } finally {
      currentUserRef.current = null;
      setUser(null);
      setSyncReady(false);
      setSyncState("guest");
      setSyncError(null);
    }
  }, []);

  const syncNow = useCallback(async () => {
    if (!user) return;
    // Force a fresh read so a retry merges the remote copy instead of
    // overwriting it with whatever happens to be local.
    currentUserRef.current = null;
    await handleSignedIn(user);
  }, [handleSignedIn, user]);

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
      user,
      cloud: cloudConfigured,
      authLoading,
      syncState,
      syncError,
      signIn,
      signUp,
      signOut,
      syncNow,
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
      user,
      authLoading,
      syncState,
      syncError,
      signIn,
      signUp,
      signOut,
      syncNow,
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
