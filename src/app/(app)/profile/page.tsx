"use client";

import {
  Check,
  Cloud,
  CloudOff,
  Download,
  Flame,
  LogIn,
  LogOut,
  Moon,
  RotateCcw,
  Settings,
  Sun,
  Target,
  Trophy,
  UserRound,
  Volume2,
  Zap,
} from "lucide-react";
import { useEffect, useState } from "react";
import { AuthDialog } from "@/components/auth-dialog";
import { LanguageMark } from "@/components/language-mark";
import { ProgressBar, ProgressRing } from "@/components/progress-ring";
import { useProgress } from "@/components/progress-provider";
import { ACHIEVEMENT_LIST, xpToday } from "@/lib/progress";
import { languageStats, totalStats } from "@/lib/progress";
import { languages } from "@/lib/content";
import { addDays, cn, levelInfo, todayKey } from "@/lib/utils";

const GOALS = [10, 20, 30, 50];

export default function ProfilePage() {
  const {
    progress,
    hydrated,
    user,
    cloud,
    syncState,
    syncError,
    setName,
    setGoal,
    updateSettings,
    resetProgress,
    signOut,
  } = useProgress();
  const [authOpen, setAuthOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  function exportData() {
    const payload = {
      exportedAt: new Date().toISOString(),
      account: user?.email ?? null,
      progress,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `lingua-${todayKey()}.json`;
    link.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    if (new URLSearchParams(window.location.search).get("account") === "1") {
      setAuthOpen(true);
    }
  }, []);

  const stats = totalStats(progress);
  const level = levelInfo(progress.xp);
  const todayXp = xpToday(progress);

  const days = Array.from({ length: 14 }, (_, index) => {
    const date = addDays(todayKey(), index - 13);
    const [year, month, day] = date.split("-").map(Number);
    return {
      date,
      xp: progress.history[date] ?? 0,
      label: new Date(year, month - 1, day).toLocaleDateString(undefined, {
        weekday: "narrow",
      }),
      today: date === todayKey(),
    };
  });
  const maxXp = Math.max(progress.goal, ...days.map((day) => day.xp), 1);
  const weekTotal = days.reduce((sum, day) => sum + day.xp, 0);
  const activeDays = days.filter((day) => day.xp > 0).length;

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label">Profile</p>
          <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
            Your learning story.
          </h1>
          <p className="mt-2 text-sm text-muted">
            {hydrated
              ? `${stats.lessonsDone} lessons · ${stats.wordsSeen} words met · level ${level.level}`
              : "A little progress every day adds up."}
          </p>
        </div>
        <span className="chip">
          <Flame className="size-3.5 text-brand" /> Best streak:{" "}
          {progress.streak.best} days
        </span>
      </header>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Account */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <p className="label">Account</p>
            {cloud ? (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-muted">
                <Cloud className="size-3.5" />
                {user
                  ? syncState === "syncing"
                    ? "Syncing…"
                    : syncState === "error"
                      ? "Sync issue"
                      : "Cloud sync on"
                  : "Cloud available"}
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[11px] text-faint">
                <CloudOff className="size-3.5" /> Local only
              </span>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-4 sm:flex-row sm:items-center">
            <span className="grid size-14 shrink-0 place-items-center rounded-2xl bg-brand font-display text-2xl font-semibold text-brand-ink">
              {user ? (user.email ?? "?").slice(0, 1).toUpperCase() : <UserRound className="size-6" />}
            </span>
            <div className="min-w-0 flex-1">
              {user ? (
                <>
                  <p className="truncate text-sm font-semibold">{user.email}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {progress.name
                      ? `Signed in as ${progress.name}`
                      : "Signed in · progress backed up"}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-sm font-semibold">You&apos;re learning as a guest</p>
                  <p className="mt-0.5 text-xs leading-relaxed text-muted">
                    Progress is saved on this device. Sign in to keep it safe and
                    sync between phone and laptop.
                  </p>
                </>
              )}
            </div>
            {user ? (
              <button
                type="button"
                onClick={() => void signOut()}
                className="btn btn-ghost h-10 shrink-0 px-4 text-xs"
              >
                <LogOut className="size-3.5" /> Sign out
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setAuthOpen(true)}
                className="btn btn-primary h-10 shrink-0 px-4 text-xs"
              >
                <LogIn className="size-3.5" /> Sign in
              </button>
            )}
          </div>

          {syncError && (
            <p className="mt-3 rounded-xl border border-bad/25 bg-bad/10 px-3 py-2 text-[11px] text-bad">
              {syncError}
            </p>
          )}

          <div className="mt-5 border-t border-line pt-4">
            <label htmlFor="profile-name" className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Display name
            </label>
            <div className="mt-2 flex gap-2">
              <input
                id="profile-name"
                value={progress.name}
                onChange={(event) => setName(event.target.value)}
                placeholder="What should we call you?"
                className="input h-10 !py-2 text-sm"
                maxLength={40}
              />
              <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-line bg-surface-2 text-good">
                <Check className="size-4" />
              </span>
            </div>
            <p className="mt-2 text-[10px] text-faint">
              Used in greetings and synced with your account.
            </p>
          </div>
        </section>

        {/* Level */}
        <section className="relative overflow-hidden rounded-4xl border border-line bg-surface p-6">
          <div className="pointer-events-none absolute -right-16 -top-20 size-56 rounded-full bg-brand/10 blur-3xl" />
          <div className="relative flex items-center gap-5">
            <ProgressRing value={level.progress} size={92} stroke={7}>
              <span className="text-center">
                <span className="block font-display text-xl font-semibold leading-none">
                  {level.level}
                </span>
                <span className="text-[9px] uppercase tracking-wider text-faint">
                  level
                </span>
              </span>
            </ProgressRing>
            <div>
              <p className="font-display text-2xl font-semibold tracking-tight">
                {level.title}
              </p>
              <p className="mt-0.5 text-xs text-muted">
                {progress.xp} XP total
              </p>
              <p className="mt-2 text-[11px] text-faint">
                {level.nextAt
                  ? `${level.nextAt - progress.xp} XP to level ${level.level + 1}`
                  : "Top level reached — legend."}
              </p>
            </div>
          </div>
          <div className="relative mt-5 grid grid-cols-3 gap-2 text-center">
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-lg font-semibold">{stats.wordsSeen}</p>
              <p className="text-[10px] text-faint">words</p>
            </div>
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-lg font-semibold">{stats.lessonsDone}</p>
              <p className="text-[10px] text-faint">lessons</p>
            </div>
            <div className="rounded-2xl bg-surface-2 px-2 py-3">
              <p className="font-display text-lg font-semibold">{progress.streak.best}</p>
              <p className="text-[10px] text-faint">best streak</p>
            </div>
          </div>
        </section>
      </div>

      {/* Activity */}
      <section className="rounded-4xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="label">Last 14 days</p>
            <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
              {weekTotal} XP earned this fortnight
            </h2>
          </div>
          <div className="flex items-center gap-3 text-xs text-muted">
            <span className="inline-flex items-center gap-1">
              <Flame className="size-3.5 text-brand" /> {progress.streak.count} day streak
            </span>
            <span className="inline-flex items-center gap-1">
              <Target className="size-3.5" /> {activeDays}/14 active days
            </span>
          </div>
        </div>

        <div className="mt-6 flex items-end gap-1.5 sm:gap-2">
          {days.map((day) => (
            <div key={day.date} className="group flex flex-1 flex-col items-center gap-1.5">
              <div className="relative flex h-28 w-full items-end rounded-lg bg-surface-2/50">
                <div
                  className={cn(
                    "w-full rounded-md transition-all duration-700",
                    day.today ? "bg-brand" : day.xp > 0 ? "bg-brand/45" : "bg-surface-3"
                  )}
                  style={{ height: `${Math.max(4, (day.xp / maxXp) * 100)}%` }}
                  title={`${day.xp} XP`}
                />
              </div>
              <span
                className={cn(
                  "text-[9px]",
                  day.today ? "font-semibold text-brand" : "text-faint"
                )}
              >
                {day.label}
              </span>
            </div>
          ))}
        </div>
        <div className="mt-3 flex items-center justify-between text-[10px] text-faint">
          <span>Today: {mounted ? todayXp : 0} / {progress.goal} XP</span>
          <span>Goal line: {progress.goal} XP</span>
        </div>
      </section>

      <div className="grid gap-4 lg:grid-cols-[1.4fr_1fr]">
        {/* Per-language */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Languages
            </h2>
            <span className="text-[11px] text-faint">by course</span>
          </div>
          <div className="mt-4 space-y-3">
            {languages.map((language) => {
              const languageStat = languageStats(progress, language.code);
              return (
                <div key={language.code} className="flex items-center gap-3">
                  <LanguageMark language={language} size="sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="truncate text-sm font-medium">{language.name}</p>
                      <p className="shrink-0 text-[10px] text-faint">
                        {languageStat.seen}/{languageStat.vocabulary} words
                      </p>
                    </div>
                    <div className="mt-1.5">
                      <ProgressBar
                        value={
                          (languageStat.seen / Math.max(1, languageStat.vocabulary)) * 100
                        }
                        color={language.accent.to}
                        className="h-1"
                      />
                    </div>
                  </div>
                  <span className="w-14 shrink-0 text-right text-[11px] text-muted">
                    {languageStat.lessonsDone}/{languageStat.lessonsTotal}
                  </span>
                </div>
              );
            })}
          </div>
        </section>

        {/* Settings */}
        <section className="rounded-4xl border border-line bg-surface p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-semibold tracking-tight">
              Preferences
            </h2>
            <Settings className="size-4 text-faint" />
          </div>

          <div className="mt-5">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Theme
            </p>
            <div className="mt-2 grid grid-cols-2 gap-2">
              {[
                { id: "dark" as const, label: "Dark", icon: Moon },
                { id: "light" as const, label: "Light", icon: Sun },
              ].map((option) => {
                const Icon = option.icon;
                const active = progress.settings.theme === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => updateSettings({ theme: option.id })}
                    className={cn(
                      "flex items-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-medium transition",
                      active
                        ? "border-brand/40 bg-brand/[0.07] text-fg"
                        : "border-line bg-surface-2/40 text-muted hover:border-line-strong"
                    )}
                    aria-pressed={active}
                  >
                    <Icon className={cn("size-3.5", active ? "text-brand" : "text-faint")} />
                    {option.label}
                    {active && <Check className="ml-auto size-3.5 text-brand" />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4">
            <p className="text-[11px] font-semibold uppercase tracking-wider text-faint">
              Daily goal
            </p>
            <div className="mt-2 grid grid-cols-4 gap-1.5">
              {GOALS.map((goal) => (
                <button
                  key={goal}
                  type="button"
                  onClick={() => setGoal(goal)}
                  className={cn(
                    "rounded-xl border py-2 text-xs font-semibold transition",
                    progress.goal === goal
                      ? "border-brand/40 bg-brand/10 text-brand"
                      : "border-line bg-surface-2/40 text-muted hover:border-line-strong"
                  )}
                >
                  {goal}
                </button>
              ))}
            </div>
            <p className="mt-1.5 text-[10px] text-faint">XP per day</p>
          </div>

          <div className="mt-4 space-y-1.5">
            <button
              type="button"
              onClick={() => updateSettings({ autoplay: !progress.settings.autoplay })}
              className="flex w-full items-center justify-between rounded-xl px-2 py-2 text-left transition hover:bg-surface-2"
            >
              <span className="flex items-center gap-2 text-xs font-medium">
                <Volume2 className="size-3.5 text-faint" /> Auto-play listening
              </span>
              <Switch on={progress.settings.autoplay} />
            </button>
            <p className="px-2 text-[10px] leading-relaxed text-faint">
              Speaker buttons always play when tapped. Autoplay only affects
              listening questions.
            </p>
          </div>
        </section>
      </div>

      {/* Achievements */}
      <section className="rounded-4xl border border-line bg-surface p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="label">Achievements</p>
            <h2 className="mt-1.5 font-display text-xl font-semibold tracking-tight">
              {progress.achievements.length} of {ACHIEVEMENT_LIST.length} unlocked
            </h2>
          </div>
          <Trophy className="size-5 text-faint" />
        </div>
        <div className="mt-5 grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
          {ACHIEVEMENT_LIST.map((achievement) => {
            const unlocked = progress.achievements.includes(achievement.id);
            return (
              <div
                key={achievement.id}
                className={cn(
                  "relative flex items-start gap-3 rounded-2xl border p-3.5 transition",
                  unlocked
                    ? "border-brand/25 bg-brand/[0.05]"
                    : "border-line bg-surface-2/30"
                )}
              >
                <span
                  className={cn(
                    "grid size-9 shrink-0 place-items-center rounded-xl text-lg",
                    unlocked ? "bg-brand/15" : "bg-surface-2 opacity-50 grayscale"
                  )}
                >
                  {achievement.icon}
                </span>
                <div className="min-w-0">
                  <p
                    className={cn(
                      "text-xs font-semibold",
                      !unlocked && "text-muted"
                    )}
                  >
                    {achievement.title}
                  </p>
                  <p className="mt-0.5 text-[10px] leading-snug text-faint">
                    {achievement.description}
                  </p>
                </div>
                {unlocked && (
                  <Check className="absolute right-2.5 top-2.5 size-3.5 text-brand" />
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Danger zone */}
      <section className="flex flex-col items-start justify-between gap-3 rounded-3xl border border-line bg-surface/50 p-5 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-semibold">Start over</p>
          <p className="mt-1 max-w-md text-xs leading-relaxed text-muted">
            Clears lessons, XP, streak, saved words and achievements. If you are
            signed in, the cleared state syncs to your account. You can export a
            copy of your data first.
          </p>
        </div>
        <div className="flex shrink-0 flex-wrap gap-2">
          <button
            type="button"
            onClick={exportData}
            className="btn h-9 border border-line px-4 text-xs text-muted hover:text-fg"
          >
            <Download className="size-3.5" /> Export data
          </button>
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="btn h-9 border border-bad/30 px-4 text-xs text-bad hover:bg-bad/10"
          >
            <RotateCcw className="size-3.5" /> Reset progress
          </button>
        </div>
      </section>

      <div className="flex items-center justify-center gap-2 pb-2 text-[10px] text-faint">
        <Zap className="size-3" /> Built for curious minds · Lingua v1.0
      </div>

      <AuthDialog open={authOpen} onClose={() => setAuthOpen(false)} />

      {confirmReset && (
        <div className="fixed inset-0 z-[95] grid place-items-center bg-black/70 p-4 backdrop-blur-sm">
          <div className="pop-in w-full max-w-sm rounded-3xl border border-line-strong bg-surface p-6">
            <h2 className="font-display text-xl font-semibold">Reset everything?</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              This cannot be undone. All lessons, XP and your streak will be
              cleared.
            </p>
            <div className="mt-5 flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="btn btn-ghost flex-1"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetProgress();
                  setConfirmReset(false);
                }}
                className="btn flex-1 bg-bad text-[#1a0505] hover:brightness-110"
              >
                Reset
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function Switch({ on }: { on: boolean }) {
  return (
    <span
      className={cn(
        "relative h-5 w-9 shrink-0 rounded-full border transition",
        on ? "border-brand/50 bg-brand" : "border-line bg-surface-3"
      )}
      aria-hidden="true"
    >
      <span
        className={cn(
          "absolute top-0.5 size-3.5 rounded-full transition-all",
          on ? "left-[18px] bg-brand-ink" : "left-0.5 bg-faint"
        )}
      />
    </span>
  );
}
