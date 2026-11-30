"use client";

import { useEffect } from "react";

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-xl flex-col items-center justify-center gap-5 px-6 text-center">
      <p className="label">Something interrupted the lesson</p>
      <h1 className="font-display text-3xl font-semibold tracking-tight sm:text-4xl">
        That was not meant to happen.
      </h1>
      <p className="text-sm leading-relaxed text-muted">
        Your saved progress is safe on this device. Try loading the page again;
        if it keeps happening, go back to the dashboard.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <button type="button" onClick={reset} className="btn btn-primary h-11 px-5">
          Try again
        </button>
        <a href="/learn" className="btn btn-ghost h-11 px-5">
          Dashboard
        </a>
      </div>
    </main>
  );
}
