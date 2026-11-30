"use client";

import {
  BookOpen,
  Flame,
  Globe2,
  Home,
  Layers3,
  Settings2,
  UserRound,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { Logo } from "@/components/logo";
import { ProgressRing } from "@/components/progress-ring";
import { ThemeToggle } from "@/components/theme-toggle";
import { useProgress } from "@/components/progress-provider";
import { xpToday } from "@/lib/progress";
import { cn, levelInfo, todayKey } from "@/lib/utils";

const NAV = [
  { href: "/learn", label: "Learn", icon: Home },
  { href: "/languages", label: "Languages", icon: Globe2 },
  { href: "/practice", label: "Practice", icon: Layers3 },
  { href: "/phrasebook", label: "Phrasebook", icon: BookOpen },
  { href: "/profile", label: "Profile", icon: UserRound },
];

function isActive(pathname: string, href: string) {
  return href === "/learn" ? pathname === href : pathname.startsWith(href);
}

export function AppShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { progress, user, hydrated, syncState } = useProgress();
  const [authOpen, setAuthOpen] = useState(false);
  const today = xpToday(progress);
  const goalPercent = progress.goal > 0 ? (today / progress.goal) * 100 : 0;
  const level = levelInfo(progress.xp);
  const studiedToday = progress.streak.last === todayKey();

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        className="sr-only z-[100] rounded-full bg-brand px-4 py-2 text-sm font-semibold text-brand-ink focus:not-sr-only focus:fixed focus:left-4 focus:top-3"
      >
        Skip to content
      </a>
      {/* Desktop sidebar */}
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-[264px] flex-col overflow-y-auto border-r border-line bg-surface/40 px-5 py-6 backdrop-blur-xl lg:flex">
        <Logo />

        <nav className="mt-9 flex flex-col gap-1" aria-label="Main">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "group relative flex items-center gap-3 rounded-2xl px-3.5 py-3 text-sm font-medium transition",
                  active
                    ? "bg-surface-2 text-fg"
                    : "text-muted hover:bg-surface-2/60 hover:text-fg"
                )}
              >
                {active && (
                  <span className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-brand" />
                )}
                <Icon
                  className={cn(
                    "size-[19px]",
                    active ? "text-brand" : "text-faint group-hover:text-muted"
                  )}
                  strokeWidth={active ? 2.2 : 1.8}
                />
                {item.label}
                {item.href === "/practice" && hydrated ? (
                  <span className="ml-auto rounded-full bg-surface-3 px-2 py-0.5 text-[10px] font-semibold text-muted">
                    {Object.values(progress.languages).reduce(
                      (sum, l) =>
                        sum +
                        Object.values(l.cards).filter(
                          (c) => c.seen > 0 && c.due <= todayKey()
                        ).length,
                      0
                    )}
                  </span>
                ) : null}
              </Link>
            );
          })}
        </nav>

        <div className="mt-auto space-y-3">
          <ThemeToggle variant="row" />
          <div className="rounded-3xl border border-line bg-surface-2/60 p-4">
            <div className="flex items-center justify-between">
              <span className="label">Daily goal</span>
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-muted">
                <Flame
                  className={cn(
                    "size-3.5",
                    studiedToday ? "text-brand" : "text-faint"
                  )}
                />
                {hydrated ? progress.streak.count : 0}
              </span>
            </div>
            <div className="mt-3 flex items-center gap-3">
              <ProgressRing
                value={hydrated ? goalPercent : 0}
                size={52}
                stroke={5}
              >
                <span className="text-[10px] font-semibold text-muted">
                  {hydrated ? Math.min(today, 999) : 0}/{progress.goal}
                </span>
              </ProgressRing>
              <div className="min-w-0">
                <p className="text-sm font-semibold">
                  {hydrated && goalPercent >= 100 ? "Goal complete" : "XP today"}
                </p>
                <p className="truncate text-xs text-muted">
                  Level {level.level} · {level.title}
                </p>
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setAuthOpen(true)}
            className="flex w-full items-center gap-3 rounded-2xl border border-line bg-surface px-3 py-2.5 text-left transition hover:border-line-strong"
          >
            {user ? (
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand font-display text-sm font-semibold text-brand-ink">
                {(user.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
            ) : (
              <span className="grid size-9 shrink-0 place-items-center rounded-full border border-line bg-surface-2 text-muted">
                <UserRound className="size-4" />
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate text-xs font-semibold">
                {user ? user.email?.split("@")[0] : "Save your progress"}
              </span>
              <span className="flex items-center gap-1.5 text-[11px] text-muted">
                <span
                  className={cn(
                    "size-1.5 rounded-full",
                    user
                      ? syncState === "error"
                        ? "bg-bad"
                        : "bg-good"
                      : "bg-faint"
                  )}
                />
                {user
                  ? syncState === "syncing"
                    ? "Syncing…"
                    : "Synced"
                  : "Sign in to sync"}
              </span>
            </span>
            <Settings2 className="size-3.5 shrink-0 text-faint" />
          </button>
        </div>
      </aside>

      {/* Mobile header */}
      <header className="sticky top-0 z-40 border-b border-line bg-bg/80 backdrop-blur-xl lg:hidden">
        <div className="flex h-16 items-center justify-between px-4">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="chip !py-1.5 text-xs">
              <Flame className="size-3.5 text-brand" />
              {hydrated ? progress.streak.count : 0}
            </span>
            <span className="chip !py-1.5 text-xs max-[380px]:hidden">
              {hydrated ? progress.xp : 0} XP
            </span>
            <ThemeToggle className="size-9" />
            <button
              type="button"
              onClick={() => setAuthOpen(true)}
              className="icon-btn size-9"
              aria-label="Account"
            >
              {user ? (
                <span className="font-display text-sm font-semibold text-brand">
                  {(user.email ?? "?").slice(0, 1).toUpperCase()}
                </span>
              ) : (
                <UserRound className="size-4" />
              )}
            </button>
          </div>
        </div>
      </header>

      <main id="main" className="lg:pl-[264px]">
        <div className="mx-auto w-full max-w-6xl px-4 pb-28 pt-6 sm:px-6 lg:px-10 lg:pb-16 lg:pt-10">
          {children}
          <footer className="mt-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4 text-[11px] text-faint">
            <span>© {new Date().getFullYear()} Lingua</span>
            <Link href="/privacy" className="transition hover:text-fg">
              Privacy
            </Link>
            <Link href="/terms" className="transition hover:text-fg">
              Terms
            </Link>
            <Link href="/api/health" className="transition hover:text-fg">
              Status
            </Link>
          </footer>
        </div>
      </main>

      {/* Mobile bottom nav */}
      <nav
        className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-xl lg:hidden"
        aria-label="Main"
      >
        <div className="grid grid-cols-5">
          {NAV.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  "flex flex-col items-center gap-1 py-2.5 text-[10px] font-medium transition",
                  active ? "text-brand" : "text-faint"
                )}
              >
                <Icon className="size-[21px]" strokeWidth={active ? 2.3 : 1.8} />
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />
    </div>
  );
}
