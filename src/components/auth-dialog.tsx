"use client";

import { CloudOff, KeyRound, Loader2, LogOut, Mail, ShieldCheck, X } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { useProgress } from "@/components/progress-provider";
import { cloudEnabled, supabase } from "@/lib/supabase";
import { cn } from "@/lib/utils";

export function AuthDialog({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const { user, signOut, setName, syncState, syncError } = useProgress();
  const [mode, setMode] = useState<"signin" | "signup" | "reset">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [pwBusy, setPwBusy] = useState(false);
  const [pwNotice, setPwNotice] = useState<string | null>(null);
  const [name, setNameInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") onClose();
    }
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open, onClose]);

  if (!open) return null;

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!supabase) {
      setError("Cloud sync is not configured for this deployment yet.");
      return;
    }
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      if (mode === "reset") {
        const { error: resetError } = await supabase.auth.resetPasswordForEmail(
          email.trim(),
          { redirectTo: `${window.location.origin}/profile?account=1` }
        );
        if (resetError) throw resetError;
        setNotice(
          "If that email has an account, a reset link is on its way. Open it, then set a new password from your account panel."
        );
        setMode("signin");
      } else if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email: email.trim(),
          password,
          options: { data: { display_name: name.trim() || undefined } },
        });
        if (signUpError) throw signUpError;
        if (name.trim()) setName(name.trim());
        if (data.session) {
          onClose();
        } else {
          setNotice(
            "Almost there — check your inbox to confirm your email, then sign in."
          );
          setMode("signin");
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email: email.trim(),
          password,
        });
        if (signInError) throw signInError;
        onClose();
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="fixed inset-0 z-[95] grid place-items-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-label="Account"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="pop-in relative w-full max-w-md overflow-hidden rounded-[1.75rem] border border-line-strong bg-surface p-6 shadow-2xl sm:p-8">
        <div className="pointer-events-none absolute -right-20 -top-24 size-56 rounded-full bg-brand/10 blur-3xl" />
        <button
          type="button"
          onClick={onClose}
          className="icon-btn absolute right-4 top-4 size-9"
          aria-label="Close"
        >
          <X className="size-4" />
        </button>

        {user ? (
          <div className="relative">
            <p className="label">Your account</p>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight">
              Synced across devices
            </h2>
            <div className="mt-6 flex items-center gap-3 rounded-2xl border border-line bg-surface-2 p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-brand font-display text-lg font-semibold text-brand-ink">
                {(user.email ?? "?").slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-medium">{user.email}</p>
                <p className="flex items-center gap-1.5 text-xs text-muted">
                  <span
                    className={cn(
                      "size-1.5 rounded-full",
                      syncState === "error" ? "bg-bad" : "bg-good"
                    )}
                  />
                  {syncState === "syncing"
                    ? "Syncing…"
                    : syncState === "error"
                      ? "Sync needs attention"
                      : "Progress synced"}
                </p>
              </div>
            </div>
            {syncError && (
              <p className="mt-3 rounded-xl border border-bad/25 bg-bad/10 px-3 py-2 text-xs text-bad">
                {syncError}
              </p>
            )}
            {pwNotice && (
              <p className="mt-3 rounded-xl border border-good/25 bg-good/10 px-3 py-2 text-xs text-good">
                {pwNotice}
              </p>
            )}
            <details className="mt-4 rounded-2xl border border-line bg-surface-2/50 p-3">
              <summary className="flex cursor-pointer items-center gap-2 text-xs font-medium text-muted">
                <KeyRound className="size-3.5" /> Change password
              </summary>
              <form
                className="mt-3 space-y-2"
                onSubmit={async (event) => {
                  event.preventDefault();
                  if (!supabase) return;
                  setPwBusy(true);
                  setPwNotice(null);
                  const { error: pwError } = await supabase.auth.updateUser({
                    password: newPassword,
                  });
                  setPwBusy(false);
                  if (pwError) {
                    setPwNotice(pwError.message);
                    return;
                  }
                  setNewPassword("");
                  setPwNotice("Password updated.");
                }}
              >
                <label htmlFor="new-password" className="label">
                  New password
                </label>
                <input
                  id="new-password"
                  type="password"
                  required
                  minLength={6}
                  value={newPassword}
                  onChange={(event) => setNewPassword(event.target.value)}
                  className="input"
                  placeholder="At least 6 characters"
                  autoComplete="new-password"
                />
                <button
                  type="submit"
                  disabled={pwBusy}
                  className="btn btn-ghost h-9 w-full text-xs"
                >
                  {pwBusy && <Loader2 className="size-3.5 animate-spin" />}
                  Update password
                </button>
              </form>
            </details>
            <button
              type="button"
              onClick={async () => {
                await signOut();
                onClose();
              }}
              className="btn btn-ghost mt-6 w-full"
            >
              <LogOut className="size-4" /> Sign out
            </button>
          </div>
        ) : (
          <div className="relative">
            <span className="grid size-11 place-items-center rounded-2xl bg-brand text-brand-ink">
              <ShieldCheck className="size-5" />
            </span>
            <h2 className="mt-4 font-display text-2xl font-semibold tracking-tight">
              {mode === "signin"
                ? "Welcome back"
                : mode === "signup"
                  ? "Save your progress"
                  : "Reset your password"}
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              {mode === "signin"
                ? "Sign in to keep your streak and vocabulary in sync."
                : mode === "signup"
                  ? "Create a free account and pick up on any device."
                  : "Enter your email and we will send a reset link."}
            </p>

            {!cloudEnabled && (
              <div className="mt-5 flex gap-3 rounded-2xl border border-warn/25 bg-warn/10 p-3 text-xs text-warn">
                <CloudOff className="mt-0.5 size-4 shrink-0" />
                <p>
                  Cloud sync is not configured. Add Supabase environment variables
                  to enable accounts. Everything still works offline on this
                  device.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-3">
              {mode === "signup" && (
                <div>
                  <label htmlFor="auth-name" className="label">
                    First name (optional)
                  </label>
                  <input
                    id="auth-name"
                    value={name}
                    onChange={(event) => setNameInput(event.target.value)}
                    className="input mt-1.5"
                    placeholder="Ama"
                    autoComplete="given-name"
                  />
                </div>
              )}
              <div>
                <label htmlFor="auth-email" className="label">
                  Email
                </label>
                <input
                  id="auth-email"
                  type="email"
                  required
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  className="input mt-1.5"
                  placeholder="you@example.com"
                  autoComplete="email"
                />
              </div>
              {mode !== "reset" && <div>
                <label htmlFor="auth-password" className="label">
                  Password
                </label>
                <input
                  id="auth-password"
                  type="password"
                  required
                  minLength={6}
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  className="input mt-1.5"
                  placeholder="At least 6 characters"
                  autoComplete={mode === "signup" ? "new-password" : "current-password"}
                />
              </div>}

              {error && (
                <p className="rounded-xl border border-bad/25 bg-bad/10 px-3 py-2 text-xs text-bad">
                  {error}
                </p>
              )}
              {notice && (
                <p className="rounded-xl border border-good/25 bg-good/10 px-3 py-2 text-xs text-good">
                  {notice}
                </p>
              )}

              <button
                type="submit"
                disabled={busy || !cloudEnabled}
                className="btn btn-primary w-full"
              >
                {busy && <Loader2 className="size-4 animate-spin" />}
                {mode === "signin"
                  ? "Sign in"
                  : mode === "signup"
                    ? "Create account"
                    : "Send reset link"}
              </button>
            </form>

            <div className="mt-4 flex items-center justify-between text-xs">
              <button
                type="button"
                onClick={() => {
                  setMode(mode === "signin" ? "signup" : "signin");
                  setError(null);
                  setNotice(null);
                }}
                className="link-quiet font-medium"
              >
                {mode === "signin"
                  ? "New here? Create an account"
                  : "Back to sign in"}
              </button>
              {mode === "signin" ? (
                <button
                  type="button"
                  onClick={() => {
                    setMode("reset");
                    setError(null);
                    setNotice(null);
                  }}
                  className="link-quiet"
                >
                  Forgot password?
                </button>
              ) : (
                <span className="inline-flex items-center gap-1.5 text-faint">
                  <Mail className="size-3.5" /> Email & password
                </span>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              className="btn btn-quiet mt-4 w-full text-xs"
            >
              Continue as guest
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
