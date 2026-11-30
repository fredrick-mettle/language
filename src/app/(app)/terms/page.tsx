import type { Metadata } from "next";
import Link from "next/link";

export const metadata: Metadata = {
  title: "Terms",
  description:
    "The simple terms for using Lingua: free to learn, no warranty, respectful use.",
};

export default function TermsPage() {
  return (
    <article className="mx-auto max-w-2xl space-y-6 pb-6">
      <header>
        <p className="label">Small print</p>
        <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
          Terms of use.
        </h1>
        <p className="mt-2 text-xs text-faint">Effective 29 November 2026</p>
      </header>

      <section className="space-y-4 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-fg">Using Lingua</h2>
        <p>
          Lingua is a free language-learning app. You may use it for personal
          study, in a classroom, or with friends. Do not attack the service,
          scrape it at scale, bypass authentication, or upload unlawful content
          through an account.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">Accounts</h2>
        <p>
          You are responsible for the email and password you use and for keeping
          access to them secure. Reset links expire and should not be shared. You
          can stop using the service at any time and clear your data from the
          profile page.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">Learning content</h2>
        <p>
          Lessons and translations are curated with care, but languages are
          living things. Regional usage, register and spelling vary. Treat Lingua
          as a study companion, not a certified translator, and check important
          documents with a qualified human.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">Audio and third parties</h2>
        <p>
          Pronunciation uses voices supplied by your browser or operating system.
          Availability and accent therefore vary by device. Supabase provides
          optional accounts and Vercel hosts the app; their terms apply to those
          services.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">No warranty</h2>
        <p>
          Lingua is provided &ldquo;as is&rdquo;, without warranties of
          merchantability, fitness for a particular purpose or uninterrupted
          availability. To the extent allowed by law, the operator is not liable
          for indirect or consequential loss arising from use of the app.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">Changes</h2>
        <p>
          Features may change as the project evolves. Material changes to these
          terms will be reflected by the date above.
        </p>

        <h2 className="font-display text-lg font-semibold text-fg">Contact</h2>
        <p>
          Questions or takedown requests:{" "}
          <a
            className="text-brand underline decoration-brand/40 underline-offset-2"
            href="https://github.com/fredrick-mettle/language/issues"
            rel="noreferrer"
            target="_blank"
          >
            open an issue on GitHub
          </a>
          .
        </p>
      </section>

      <p className="text-sm text-muted">
        See also{" "}
        <Link href="/privacy" className="text-brand underline underline-offset-2">
          the privacy policy
        </Link>
        .
      </p>
    </article>
  );
}
