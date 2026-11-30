import {
  ArrowRight,
  ArrowUpRight,
  Check,
  Flame,
  Globe2,
  Headphones,
  Repeat2,
  Sparkles,
  Target,
  Volume2,
} from "lucide-react";
import Link from "next/link";
import { LanguageMark, LanguagePill } from "@/components/language-mark";
import { Logo } from "@/components/logo";
import { SpeakButton } from "@/components/speak-button";
import { ThemeToggle } from "@/components/theme-toggle";
import { languages, levelRange, totalLessons, totalPhrases } from "@/lib/content";
import { readableAccent } from "@/lib/utils";

const MARQUEE = [
  "hola",
  "bonjour",
  "こんにちは",
  "مرحباً",
  "habari",
  "akwaaba",
  "gracias",
  "merci",
  "ありがとう",
  "شكراً",
  "asante",
  "medaase",
  "buenos días",
  "bonsoir",
  "おはよう",
  "أهلاً",
  "danke",
  "ciao",
  "obrigado",
  "감사합니다",
  "谢谢",
  "धन्यवाद",
  "thanks",
  "guten Tag",
  "buongiorno",
  "bom dia",
  "안녕하세요",
  "你好",
  "नमस्ते",
  "hello",
];

const SPOTLIGHT = languages.find((language) => language.code === "ja") ?? languages[0];

const THANK_YOU = [
  { code: "es", word: "gracias", hint: "Spanish" },
  { code: "fr", word: "merci", hint: "French" },
  { code: "de", word: "danke", hint: "German" },
  { code: "it", word: "grazie", hint: "Italian" },
  { code: "pt", word: "obrigado", hint: "Portuguese" },
  { code: "ja", word: "ありがとう", hint: "Japanese" },
  { code: "ko", word: "감사합니다", hint: "Korean" },
  { code: "zh", word: "谢谢", hint: "Mandarin" },
  { code: "hi", word: "धन्यवाद", hint: "Hindi" },
  { code: "ar", word: "شكراً", hint: "Arabic" },
  { code: "sw", word: "asante", hint: "Swahili" },
  { code: "tw", word: "medaase", hint: "Twi" },
  { code: "en", word: "thank you", hint: "English" },
];

export default function LandingPage() {
  return (
    <div className="overflow-x-clip">
      <header className="relative z-30">
        <div className="mx-auto flex h-20 max-w-6xl items-center justify-between px-5 lg:px-8">
          <Logo />
          <nav className="hidden items-center gap-8 text-sm text-muted md:flex">
            <a href="#languages" className="transition hover:text-fg">
              Languages
            </a>
            <a href="#how-it-works" className="transition hover:text-fg">
              How it works
            </a>
            <a href="#reviews" className="transition hover:text-fg">
              Smart review
            </a>
          </nav>
          <div className="flex items-center gap-2.5">
            <ThemeToggle className="hidden min-[400px]:inline-flex" />
            <Link href="/profile" className="hidden text-sm text-muted transition hover:text-fg sm:block">
              Sign in
            </Link>
            <Link href="/learn" className="btn btn-primary h-10 px-5 text-[13px]">
              Start learning
              <ArrowRight className="size-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative">
        <div
          className="pointer-events-none absolute inset-0 -top-24"
          style={{
            backgroundImage:
              "linear-gradient(var(--line) 1px, transparent 1px), linear-gradient(90deg, var(--line) 1px, transparent 1px)",
            backgroundSize: "64px 64px",
            maskImage:
              "radial-gradient(ellipse 70% 60% at 50% 0%, #000 10%, transparent 75%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 60% at 50% 0%, #000 10%, transparent 75%)",
          }}
        />
        <div className="pointer-events-none absolute -left-32 top-10 size-[420px] rounded-full bg-brand/[0.07] blur-[110px]" />
        <div className="pointer-events-none absolute -right-24 top-40 size-[380px] rounded-full bg-[#4f8dff]/[0.08] blur-[110px]" />

        <div className="relative mx-auto max-w-6xl px-5 pb-16 pt-10 sm:pt-16 lg:px-8 lg:pb-24">
          <div className="grid items-center gap-16 lg:grid-cols-[1.04fr_0.96fr]">
            <div className="reveal">
              <div className="chip !border-brand/25 !bg-brand/[0.08] !text-brand">
                <Sparkles className="size-3.5" />
                {languages.length} languages · {totalLessons} lessons · free forever
              </div>
              <h1 className="mt-6 font-display text-[clamp(2.9rem,6vw,4.9rem)] font-semibold leading-[0.95] tracking-[-0.03em]">
                The whole world
                <br />
                is a{" "}
                <span className="font-serif italic font-normal tracking-[-0.01em] text-brand">
                  conversation.
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-[1.05rem] leading-relaxed text-muted sm:text-lg">
                Learn thirteen languages — from Spanish and French to Korean,
                Hindi and Twi — through short, audio-rich lessons. Every language
                runs from A1 beginner to C2 mastery (English word power starts at
                A2): hear every word, build real phrases, and keep a streak that
                actually sticks.
              </p>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <Link href="/learn" className="btn btn-primary h-13 px-7 text-[15px]">
                  Start learning — it&apos;s free
                  <ArrowRight className="size-4" />
                </Link>
                <Link href="/languages" className="btn btn-ghost h-13 px-6 text-[15px]">
                  Explore languages
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-3 text-xs text-faint">
                <div className="flex items-center">
                  {languages.slice(0, 5).map((language, index) => (
                    <span
                      key={language.code}
                      className="-ml-2 grid size-8 place-items-center rounded-full border-2 border-bg font-display text-[11px] font-semibold text-[#12140a] first:ml-0"
                      style={{
                        backgroundImage: `linear-gradient(140deg, ${language.accent.from}, ${language.accent.to})`,
                        zIndex: 10 - index,
                      }}
                    >
                      {language.monogram}
                    </span>
                  ))}
                </div>
                <span>No sign-up needed · Progress saved on your device</span>
              </div>
            </div>

            <div className="relative mx-auto h-[440px] w-full max-w-[500px] sm:h-[480px]">
              <div className="pointer-events-none absolute inset-10 rounded-full bg-[radial-gradient(circle,rgba(214,244,95,0.16),transparent_65%)] blur-2xl" />

              <div
                className="animate-floaty card absolute left-0 top-4 w-[290px] p-6 shadow-2xl shadow-black/30 sm:w-[310px]"
                style={{ ["--tilt" as string]: "-3deg", animationDelay: "0s" }}
              >
                <div className="flex items-center justify-between">
                  <LanguagePill language={languages[0]} />
                  <SpeakButton text="hola, ¿cómo estás?" locale="es-ES" />
                </div>
                <p className="mt-6 font-display text-[3.4rem] font-medium leading-none tracking-tight">
                  hola
                </p>
                <p className="mt-2 text-sm text-muted">hello · Spanish</p>
                <div className="mt-6 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                  <div className="h-full w-[62%] rounded-full bg-[#ffb020]" />
                </div>
                <div className="mt-2.5 flex justify-between text-[11px] text-faint">
                  <span>Lesson 1 · First hellos</span>
                  <span>62%</span>
                </div>
              </div>

              <div
                className="animate-floaty card absolute right-0 top-[190px] w-[245px] p-5 shadow-2xl shadow-black/30 sm:w-[260px]"
                style={{ ["--tilt" as string]: "4deg", animationDelay: "0.8s" }}
              >
                <div className="flex items-center justify-between">
                  <LanguagePill language={SPOTLIGHT} />
                  <SpeakButton text="こんにちは" locale="ja-JP" />
                </div>
                <p className="mt-4 font-display text-3xl font-medium leading-tight">
                  こんにちは
                </p>
                <p className="mt-1.5 text-xs text-muted">
                  konnichiwa <span className="text-faint">· hello</span>
                </p>
              </div>

              <div
                className="animate-floaty absolute bottom-0 left-5 w-[248px] rotate-[-1deg] rounded-3xl border border-line bg-surface-2/90 p-4 shadow-2xl shadow-black/30 backdrop-blur-xl sm:left-12"
                style={{ animationDelay: "1.6s" }}
              >
                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-2 text-xs font-semibold">
                    <Flame className="size-4 text-brand" /> 12 day streak
                  </span>
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-faint">
                    today
                  </span>
                </div>
                <div className="mt-3 grid grid-cols-7 gap-1.5">
                  {Array.from({ length: 14 }, (_, index) => (
                    <span
                      key={index}
                      className={`h-4 rounded-[4px] ${
                        index > 2 && index < 12 ? "bg-brand" : "bg-surface-3"
                      } ${index === 13 ? "ring-1 ring-brand/60" : ""}`}
                    />
                  ))}
                </div>
                <p className="mt-2.5 text-[11px] text-muted">
                  30 XP today · goal reached
                </p>
              </div>

              <div className="absolute right-2 top-1 hidden rotate-[8deg] rounded-2xl border border-line bg-surface px-3.5 py-2 text-[11px] font-medium text-muted shadow-xl sm:block">
                <span className="font-serif text-base italic text-fg">akwaaba</span>{" "}
                · welcome
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Marquee */}
      <div className="marquee-mask relative border-y border-line py-4">
        <div className="marquee-track flex items-center gap-8 whitespace-nowrap">
          {[...MARQUEE, ...MARQUEE].map((word, index) => (
            <span key={`${word}-${index}`} className="flex items-center gap-8">
              <span className="font-serif text-xl italic text-muted/80">
                {word}
              </span>
              <span className="size-1 rounded-full bg-faint/50" />
            </span>
          ))}
        </div>
      </div>

      {/* Stats */}
      <section className="mx-auto max-w-6xl px-5 py-14 lg:px-8">
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
          {[
            { value: String(languages.length), label: "languages, curated" },
            { value: String(totalLessons), label: "bite-size lessons" },
            { value: totalPhrases.toLocaleString(), label: "words & phrases" },
            { value: "100%", label: "free, no ads" },
          ].map((stat) => (
            <div key={stat.label} className="border-l border-line pl-5">
              <p className="font-display text-4xl font-semibold tracking-tight">
                {stat.value}
              </p>
              <p className="mt-1 text-xs text-muted">{stat.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Languages */}
      <section id="languages" className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-xl">
            <p className="label">Choose your adventure</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              {languages.length} doorways into
              <br />
              <span className="font-serif italic font-normal text-muted">the same world.</span>
            </h2>
          </div>
          <Link href="/languages" className="btn btn-ghost">
            Browse all languages <ArrowUpRight className="size-4" />
          </Link>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {languages.map((language) => (
            <Link
              key={language.code}
              href={`/languages/${language.code}`}
              className="group relative overflow-hidden rounded-4xl border border-line bg-surface p-6 transition duration-300 hover:-translate-y-1 hover:border-line-strong"
            >
              <div
                className="pointer-events-none absolute -right-16 -top-16 size-40 rounded-full opacity-0 blur-3xl transition duration-500 group-hover:opacity-25"
                style={{ background: language.accent.to }}
              />
              <div className="relative flex items-start justify-between">
                <LanguageMark language={language} size="lg" />
                <span className="rounded-full border border-line px-2.5 py-1 text-[10px] font-medium uppercase tracking-wider text-faint">
                  {language.difficulty}
                </span>
              </div>
              <h3 className="relative mt-6 font-display text-2xl font-semibold tracking-tight">
                {language.name}
              </h3>
              <p className="relative text-sm text-muted">
                {language.nativeName !== language.name
                  ? `${language.nativeName} · `
                  : ""}
                {language.lessons.length} lessons · {levelRange(language.lessons)}
              </p>
              <p className="relative mt-4 min-h-10 text-sm leading-relaxed text-muted">
                {language.tagline}
              </p>
              <div className="relative mt-5 flex items-center justify-between border-t border-line pt-4 text-xs">
                <span className="text-faint">{language.speakers}</span>
                <span
                  className="inline-flex items-center gap-1 font-medium"
                  style={{ color: readableAccent(language.accent.from) }}
                >
                  Start <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </span>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* Feature split */}
      <section
        id="reviews"
        className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20"
      >
        <div className="grid items-center gap-12 lg:grid-cols-2">
          <div className="relative order-2 lg:order-1">
            <div className="pointer-events-none absolute -inset-6 rounded-[3rem] bg-[radial-gradient(circle_at_30%_20%,rgba(79,141,255,0.16),transparent_65%)] blur-2xl" />
            <div className="relative rounded-5xl border border-line bg-surface p-6 shadow-2xl shadow-black/20 sm:p-8">
              <div className="flex items-center justify-between">
                <span className="chip !bg-surface-2">
                  <Repeat2 className="size-3.5" /> Review · due now
                </span>
                <span className="text-xs font-medium text-muted">4 / 10</span>
              </div>
              <div className="mt-4 h-1.5 overflow-hidden rounded-full bg-surface-3">
                <div className="h-full w-[40%] rounded-full bg-brand" />
              </div>

              <div className="mt-8 text-center">
                <p className="text-xs uppercase tracking-[0.18em] text-faint">
                  Spanish → English
                </p>
                <p className="mt-4 font-display text-5xl font-medium tracking-tight">
                  mucho gusto
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <SpeakButton text="mucho gusto" locale="es-ES" />
                  <span className="chip !bg-surface-2">informal · phrase</span>
                </div>
              </div>

              <div className="mt-8 grid grid-cols-2 gap-2.5">
                {[
                  "nice to meet you",
                  "good night",
                  "see you later",
                  "you're welcome",
                ].map((option, index) => (
                  <div
                    key={option}
                    className={`rounded-2xl border px-4 py-3.5 text-sm ${
                      index === 0
                        ? "border-good/50 bg-good/10 text-fg"
                        : "border-line bg-surface-2 text-muted"
                    }`}
                  >
                    <span className="flex items-center justify-between">
                      {option}
                      {index === 0 && <Check className="size-3.5 text-good" />}
                    </span>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex items-center justify-between rounded-2xl border border-good/25 bg-good/[0.07] px-4 py-3">
                <p className="text-xs text-good">
                  <strong className="font-semibold">Muy bien.</strong> Next review
                  in 4 days.
                </p>
                <ArrowRight className="size-4 text-good" />
              </div>
            </div>
          </div>

          <div className="order-1 lg:order-2">
            <p className="label">Remember, not just repeat</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight sm:text-5xl">
              Built so words
              <br />
              <span className="font-serif italic font-normal text-muted">actually stick.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-muted">
              Every word you learn becomes a flashcard. Lingua schedules it with
              spaced repetition — bringing it back right before you forget, never
              when it&apos;s a waste of time.
            </p>
            <div className="mt-8 space-y-5">
              {[
                {
                  icon: Repeat2,
                  title: "Smart spaced repetition",
                  body: "An adaptive schedule that rewards what you remember and revisits what you don't.",
                },
                {
                  icon: Headphones,
                  title: "Hear every word",
                  body: "Instant pronunciation using your device's built-in voices, with a slow mode for tricky sounds.",
                },
                {
                  icon: Target,
                  title: "Small daily goals",
                  body: "10–50 XP a day. Enough to build a habit, never enough to feel like homework.",
                },
                {
                  icon: Globe2,
                  title: "Every language, one place",
                  body: "Study one seriously or dip into several. Your progress in each stays separate and safe.",
                },
              ].map((feature) => (
                <div key={feature.title} className="flex gap-4">
                  <span className="grid size-10 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-brand">
                    <feature.icon className="size-[18px]" />
                  </span>
                  <div>
                    <p className="text-sm font-semibold">{feature.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-muted">
                      {feature.body}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section
        id="how-it-works"
        className="border-y border-line bg-surface/30"
      >
        <div className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
          <div className="max-w-xl">
            <p className="label">Simple by design</p>
            <h2 className="mt-3 font-display text-4xl font-semibold tracking-tight">
              Three minutes is enough.
            </h2>
          </div>
          <div className="mt-10 grid gap-4 md:grid-cols-3">
            {[
              {
                step: "01",
                title: "Pick a language",
                body: "Browse the sounds, the script and the culture before you commit. No sign-up, no paywall.",
              },
              {
                step: "02",
                title: "Do one lesson",
                body: "Listen, choose, type and build. Each lesson mixes four exercise types so it never feels like a drill.",
              },
              {
                step: "03",
                title: "Come back tomorrow",
                body: "Your daily review brings the right words back at the right moment. Streaks do the rest.",
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-4xl border border-line bg-surface p-6"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs text-faint">{item.step}</span>
                  <span className="size-2 rounded-full bg-brand" />
                </div>
                <h3 className="mt-10 font-display text-xl font-semibold tracking-tight">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {item.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Thank you band */}
      <section className="mx-auto max-w-6xl px-5 py-16 lg:px-8 lg:py-20">
        <div className="rounded-5xl border border-line bg-surface p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="label">One word, {THANK_YOU.length} ways</p>
              <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight sm:text-4xl">
                Thank you.
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-muted">
              A first word is a small act of respect. Tap any of these to hear how
              it sounds.
            </p>
          </div>
          <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {THANK_YOU.map((entry) => {
              const language = languages.find((item) => item.code === entry.code);
              if (!language) return null;
              return (
                <div
                  key={entry.code}
                  className="flex items-center gap-4 rounded-2xl border border-line bg-surface-2/50 px-4 py-3.5"
                >
                  <span
                    className="grid size-9 shrink-0 place-items-center rounded-xl font-display text-sm font-semibold text-[#12140a]"
                    style={{
                      backgroundImage: `linear-gradient(140deg, ${language.accent.from}, ${language.accent.to})`,
                    }}
                  >
                    {language.monogram}
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-display text-xl font-medium">
                      {entry.word}
                    </p>
                    <p className="text-[11px] text-faint">{entry.hint}</p>
                  </div>
                  <SpeakButton text={entry.word} locale={language.ttsLocale} />
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-20 lg:px-8">
        <div className="grain relative overflow-hidden rounded-5xl bg-brand px-6 py-14 text-brand-ink sm:px-12 lg:py-20">
          <div className="pointer-events-none absolute -right-24 -top-24 size-80 rounded-full bg-white/30 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-32 left-1/3 size-80 rounded-full bg-black/10 blur-3xl" />
          <div className="relative max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-brand-ink/60">
              Your first word is waiting
            </p>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.02] tracking-tight sm:text-5xl lg:text-6xl">
              Start a conversation
              <br />
              <span className="font-serif italic font-normal">you&apos;ll remember.</span>
            </h2>
            <p className="mt-5 max-w-lg text-[15px] leading-relaxed text-brand-ink/75">
              Five minutes today beats five hours next month. Choose a language and
              take the first small step — no account needed.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/learn"
                className="btn bg-brand-ink px-7 py-3.5 text-[15px] text-brand hover:bg-brand-ink/90"
              >
                Start learning free <ArrowRight className="size-4" />
              </Link>
              <Link
                href="/languages"
                className="btn border border-brand-ink/20 px-6 py-3.5 text-[15px] text-brand-ink hover:bg-brand-ink/5"
              >
                See all {languages.length} languages
              </Link>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-6xl flex-col gap-8 px-5 py-10 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div>
            <Logo />
            <p className="mt-3 max-w-sm text-xs leading-relaxed text-muted">
              A calmer way to learn languages. {languages.length} courses, real
              audio, and a vocabulary that grows with you. Built with Next.js,
              Supabase and Vercel.
            </p>
          </div>
          <div className="flex flex-wrap gap-8 text-xs">
            <div className="space-y-2">
              <p className="font-semibold text-fg">Explore</p>
              <Link href="/learn" className="block text-muted hover:text-fg">
                Dashboard
              </Link>
              <Link href="/languages" className="block text-muted hover:text-fg">
                Languages
              </Link>
              <Link href="/phrasebook" className="block text-muted hover:text-fg">
                Phrasebook
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-fg">Practice</p>
              <Link href="/practice" className="block text-muted hover:text-fg">
                Daily review
              </Link>
              <Link href="/profile" className="block text-muted hover:text-fg">
                Your progress
              </Link>
            </div>
            <div className="space-y-2">
              <p className="font-semibold text-fg">Small print</p>
              <p className="text-muted">Free, no ads, no tracking.</p>
              <p className="flex items-center gap-1.5 text-muted">
                <Volume2 className="size-3.5" /> Audio by your browser
              </p>
              <div className="flex items-center gap-2 pt-1 text-muted">
                <span>Theme</span>
                <ThemeToggle className="size-7" />
              </div>
              <div className="flex gap-3 pt-1">
                <Link href="/privacy" className="text-muted hover:text-fg">
                  Privacy
                </Link>
                <Link href="/terms" className="text-muted hover:text-fg">
                  Terms
                </Link>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-line">
          <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-5 py-4 text-[11px] text-faint lg:px-8">
            <p>© {new Date().getFullYear()} Lingua. Made for the curious.</p>
            <p>Your progress stays on your device unless you sign in.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
