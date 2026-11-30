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

export type ThemeName = "dark" | "light";

export type Palette = {
  bg: string;
  surface: string;
  surface2: string;
  surface3: string;
  line: string;
  lineStrong: string;
  fg: string;
  muted: string;
  faint: string;
  brand: string;
  brandInk: string;
  good: string;
  bad: string;
  warn: string;
  listen: string;
  type: string;
  build: string;
  shadow: string;
  scrim: string;
};

/**
 * Mirrors the web tokens in src/app/globals.css so the two apps feel like the
 * same product. The light palette intentionally keeps one faint grey instead
 * of the old double-grey bug we fixed on web.
 */
export const palettes: Record<ThemeName, Palette> = {
  dark: {
    bg: "#0a0b0f",
    surface: "#111217",
    surface2: "#171920",
    surface3: "#1e212a",
    line: "rgba(255,255,255,0.08)",
    lineStrong: "rgba(255,255,255,0.16)",
    fg: "#f6f4ee",
    muted: "#9b9dac",
    faint: "#6d7080",
    brand: "#d6f45f",
    brandInk: "#0c0f04",
    good: "#3ecf9a",
    bad: "#ff6b6b",
    warn: "#f6c453",
    listen: "#7cb0ff",
    type: "#f0a45c",
    build: "#c59bff",
    shadow: "#000000",
    scrim: "rgba(10,11,15,0.72)",
  },
  light: {
    bg: "#f6f4ed",
    surface: "#ffffff",
    surface2: "#efece3",
    surface3: "#e6e2d6",
    line: "rgba(18,20,26,0.09)",
    lineStrong: "rgba(18,20,26,0.18)",
    fg: "#15161c",
    muted: "#5f616b",
    faint: "#62646e",
    brand: "#5f8000",
    brandInk: "#fbffe9",
    good: "#0d7f58",
    bad: "#cf2f2f",
    warn: "#a46500",
    listen: "#1d5fa8",
    type: "#8a4500",
    build: "#66379e",
    shadow: "#12141a",
    scrim: "rgba(246,244,237,0.78)",
  },
};

const THEME_KEY = "lingua.mobile.theme";

type ThemeContextValue = {
  theme: ThemeName;
  palette: Palette;
  isDark: boolean;
  ready: boolean;
  setTheme: (theme: ThemeName) => void;
  toggleTheme: () => void;
};

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeName>("dark");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    AsyncStorage.getItem(THEME_KEY)
      .then((stored) => {
        if (mounted && (stored === "dark" || stored === "light")) {
          setThemeState(stored);
        }
      })
      .catch(() => undefined)
      .finally(() => {
        if (mounted) setReady(true);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const setTheme = useCallback((next: ThemeName) => {
    setThemeState(next);
    AsyncStorage.setItem(THEME_KEY, next).catch(() => undefined);
  }, []);

  const toggleTheme = useCallback(() => {
    setThemeState((current) => {
      const next = current === "dark" ? "light" : "dark";
      AsyncStorage.setItem(THEME_KEY, next).catch(() => undefined);
      return next;
    });
  }, []);

  const value = useMemo<ThemeContextValue>(
    () => ({
      theme,
      palette: palettes[theme],
      isDark: theme === "dark",
      ready,
      setTheme,
      toggleTheme,
    }),
    [theme, ready, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme must be used inside ThemeProvider");
  return context;
}

/** Adds an alpha channel to one of our #rrggbb tokens. */
export function alpha(hex: string, amount: number): string {
  const value = Math.round(Math.min(1, Math.max(0, amount)) * 255)
    .toString(16)
    .padStart(2, "0");
  return `${hex}${value}`;
}
