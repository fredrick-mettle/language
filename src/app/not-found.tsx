import Link from "next/link";
import { Logo } from "@/components/logo";

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-2xl flex-col items-center justify-center gap-6 px-6 text-center">
      <Logo />
      <p className="label">404 · wrong turn</p>
      <h1 className="font-display text-4xl font-semibold tracking-tight sm:text-5xl">
        This page went wandering.
      </h1>
      <p className="max-w-md text-sm leading-relaxed text-muted">
        The link may be old, or the lesson may have moved. Head back to the
        library and pick up where you left off.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/languages" className="btn btn-primary h-11 px-5">
          Browse languages
        </Link>
        <Link href="/learn" className="btn btn-ghost h-11 px-5">
          Go to dashboard
        </Link>
      </div>
    </main>
  );
}
