# Lingua

A calm, audio-rich language-learning web app. Six courses — Spanish, French, Japanese, Arabic, Swahili and Twi — with short lessons, spaced-repetition reviews, a searchable phrasebook and daily streaks.

Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, optional **Supabase** accounts/cloud sync, and deployed on **Vercel**.

## What's inside

- **36 lessons** across 6 languages, each mixing four exercise types: multiple choice, listening, typing and phrase building.
- **Real audio** on every word through the browser's Web Speech API, including a slow playback mode and a graceful fallback where a language has no native voice (Twi).
- **Spaced repetition** — every answer schedules the word into a Leitner-style box (1 day → 2 weeks).
- **Daily review, quick quizzes and flashcards** with self-rated recall.
- **Phrasebook** with 300+ phrases, search, category filters, favourites and a "practise saved words" flow.
- **Progress dashboard** — XP, levels, streaks, 7/14-day activity, per-language progress and 8 achievements.
- **Guest-first** — everything works and persists locally without an account. Sign in (optional) to sync through Supabase.
- **Dark / light theme**, daily goals, audio preferences, keyboard shortcuts and reduced-motion support.

## Run it locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). No environment variables are required for local use; progress is stored in `localStorage`.

To enable accounts and cloud sync:

```bash
cp .env.example .env.local
```

Fill in the two `NEXT_PUBLIC_SUPABASE_*` values from your Supabase project (Project settings → API). Then apply the schema below.

## Supabase setup

Run [`supabase/migrations/0001_profiles.sql`](supabase/migrations/0001_profiles.sql) in the SQL editor (or with the Supabase CLI). It creates:

- a `public.profiles` table (`id`, `display_name`, `progress` as JSONB, `updated_at`),
- row-level security so learners can only read/write their own row,
- a trigger that creates a profile on signup,
- an `updated_at` trigger.

Auth uses email + password. For a smooth demo, turn on **Confirm email → off** (Authentication → Providers → Email) so new accounts are usable immediately. For production, turn confirmation back on.

If the environment variables are absent, the account dialog gracefully explains that cloud sync is not configured and the app stays local-only.

## Project structure

```
src/
  app/
    page.tsx                     marketing landing page
    (app)/learn                  dashboard
    (app)/languages              course library + [code] detail
    lesson/[code]/[lessonId]     full-screen lesson player
    (app)/practice               review hub, flashcards, quizzes
    (app)/phrasebook             searchable phrasebook
    (app)/profile                account, stats, settings
  components/                    app shell, lesson player, auth, cards…
  lib/
    content/                     curated language data (types + 6 courses)
    exercises.ts                 deterministic exercise & quiz generation
    progress.ts                  XP, streaks, SRS scheduling, achievements
    study.ts                     review-queue helpers
    supabase.ts                  optional cloud client
    tts.ts                       Web Speech helper
supabase/migrations/             SQL schema for cloud sync
```

## Content model

Every language is a typed object (`src/lib/content/types.ts`) holding metadata, a script/alphabet guide, cultural notes and six lessons. A lesson is a curated list of vocabulary entries with optional romanization and usage notes. Exercises are generated deterministically from that data with a seeded PRNG, so there is no separate exercise-authoring step — add words and the lesson, review queue, phrasebook and quizzes all update.

## Notes

- Audio quality depends on the voices installed on the visitor's device. Japanese, Arabic, Spanish, French and Swahili have broad voice coverage; Twi usually does not yet, and the app tells the learner so.
- Progress is local-first. Cloud saves are debounced, and signing in merges local + remote snapshots (maximum XP, union of cards/favourites, latest streak).
- No accounts, analytics or cookies are required to learn.

## Scripts

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run start      # serve the production build
npm run typecheck  # TypeScript check
npm run validate:content  # verify all 36 lessons, exercises and scheduler rules
```
