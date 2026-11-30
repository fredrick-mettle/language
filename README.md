# Lingua

A calm, audio-rich language-learning web app. Thirteen courses — Spanish, French, German, Italian, Portuguese, Japanese, Korean, Mandarin Chinese, Hindi, Arabic, Swahili, Twi and English — with short lessons, spaced-repetition reviews, a searchable phrasebook and daily streaks.

Live at **[lingua-two-xi.vercel.app](https://lingua-two-xi.vercel.app)**.

Built with **Next.js 16**, **React 19**, **Tailwind CSS 4**, optional **Supabase** accounts/cloud sync, and deployed on **Vercel**. A native **iOS + Android** app lives in [`mobile/`](mobile/README.md), built with Expo and sharing the same curriculum, exercise engine and progress model.

## What's inside

- **308 lessons** across 13 courses on a full **CEFR A1 → C2** path (English word power starts at A2): four lessons at every level, each mixing four exercise types — multiple choice, listening, typing and phrase building.
- **2,035 words and phrases** in total, from first hellos and numbers to meetings, negotiation, formal register and public speaking.
- **English word power** — because English is the app's home language, its course teaches precise verbs, vivid adjectives, idioms, connectors and small talk through plain-English definitions instead of translations.
- **Real audio** on every word through the browser's Web Speech API, including a slow playback mode and a graceful fallback where a language has no native voice (Twi).
- **Spaced repetition** — every answer schedules the word into a Leitner-style box (1 day → 2 weeks).
- **Daily review, quick quizzes and flashcards** with self-rated recall.
- **Phrasebook** with all 2,035 phrases, search across every language, category filters, favourites and a "practise saved words" flow.
- **Progress dashboard** — XP, levels, streaks, 7/14-day activity, per-language progress and 8 achievements.
- **Guest-first** — everything works and persists locally without an account. Sign in (optional) to sync through Supabase.
- **Dark / light theme**, switchable from the landing page, sidebar, mobile header, lesson player and profile, with daily goals, audio preferences, keyboard shortcuts and reduced-motion support.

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

## Run the mobile app

The Expo app reuses the web's content and progress logic and adds native audio and on-device storage.

```bash
cd mobile
npm install
npm start          # scan the QR code with Expo Go
npm run ios        # iOS simulator (macOS)
npm run android    # Android emulator or device
npm run web        # browser preview of the native UI
```

The root scripts `npm run mobile`, `npm run mobile:web` and `npm run mobile:typecheck` are shortcuts. See [`mobile/README.md`](mobile/README.md) for the architecture, optional Supabase setup and EAS build instructions.

Mobile cloud sync uses the same `public.profiles` table and anon key as the web app, with the learner's session stored in AsyncStorage. To enable it, copy `mobile/.env.example` to `mobile/.env.local` and add the public Supabase URL and anon key. Without those values the app stays fully offline.

## Supabase setup

Run [`supabase/migrations/0001_profiles.sql`](supabase/migrations/0001_profiles.sql) in the SQL editor (or with the Supabase CLI). It creates:

- a `public.profiles` table (`id`, `display_name`, `progress` as JSONB, `updated_at`),
- row-level security so learners can only read/write their own row,
- a trigger that creates a profile on signup,
- an `updated_at` trigger.

Auth uses email + password. The hosted demo keeps **Confirm email → off** (Authentication → Providers → Email) so new accounts are usable immediately. Before a public launch, connect custom SMTP and turn confirmation on: Supabase's built-in mailer is limited to a couple of messages an hour, which also throttles password-reset emails.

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
    content/                     curated language data (types + 13 courses)
    exercises.ts                 deterministic exercise & quiz generation
    progress.ts                  XP, streaks, SRS scheduling, achievements
    study.ts                     review-queue helpers
    supabase.ts                  optional cloud client
    tts.ts                       Web Speech helper
supabase/migrations/             SQL schema for cloud sync
mobile/                          Expo / React Native iOS & Android app
  app/                           Expo Router screens and tabs
  src/                           theme, progress store, native speech, shared-core re-exports
  app.json, eas.json             identifiers, icons, splash, build profiles
```

## Course catalogue

| Course | Code | Lessons | Words | Path |
| --- | --- | ---: | ---: | --- |
| Spanish | `es` | 24 | 160 | A1–C2 |
| French | `fr` | 24 | 160 | A1–C2 |
| German | `de` | 24 | 158 | A1–C2 |
| Italian | `it` | 24 | 158 | A1–C2 |
| Portuguese (Brazilian) | `pt` | 24 | 158 | A1–C2 |
| Japanese | `ja` | 24 | 160 | A1–C2 |
| Korean | `ko` | 24 | 158 | A1–C2 |
| Mandarin Chinese | `zh` | 24 | 158 | A1–C2 |
| Hindi | `hi` | 24 | 158 | A1–C2 |
| Arabic | `ar` | 24 | 159 | A1–C2 |
| Swahili | `sw` | 24 | 159 | A1–C2 |
| Twi | `tw` | 24 | 157 | A1–C2 |
| English (word power) | `en` | 20 | 132 | A2–C2 |

## Content model

Every language is a typed object (`src/lib/content/types.ts`) holding metadata, a script/alphabet guide, cultural notes and a level-tagged lesson path. The six original lessons form the A1/A2 core (A2/B1 for English); eighteen shared A1–C2 lessons add time, shopping, arrangements, problem-solving, meetings and public speaking. They are built from a compact per-language pack in `src/lib/content/advanced/`, using one curriculum and teaching notes across all courses. A lesson is a curated list of vocabulary entries with optional romanization and usage notes. Exercises are generated deterministically from that data with a seeded PRNG, so there is no separate exercise-authoring step — add words and the lesson, review queue, phrasebook and quizzes all update.

## Production

- **Hosting:** Vercel, production alias `lingua-two-xi.vercel.app`.
- **Health check:** `GET /api/health` returns build-safe counts and a timestamp.
- **SEO:** `sitemap.xml` includes every course and lesson; `robots.txt` points at it.
- **Security headers:** CSP (with a constrained `frame-ancestors` allowlist for previews), HSTS, nosniff, strict referrer policy and a restrictive permissions policy are set in `next.config.ts`.
- **Verification:** `npm run verify` runs typecheck, 15,169 content checks and a production build; Vercel builds every push to the branch.
- **Environment:** copy `.env.example` to `.env.local`. Supabase is optional; without it the app is fully local-first. In Supabase Auth, set the Site URL to the production domain and allow `https://lingua-two-xi.vercel.app/profile*` as a redirect URL so password-reset emails return to the app.
- **Legal:** `/privacy` and `/terms` are linked from the app shell and landing page.

## Notes

- Audio quality depends on the voices installed on the visitor's device. Spanish, French, German, Italian, Portuguese, Japanese, Korean, Mandarin, Hindi, Arabic and English have broad voice coverage; Swahili is common, while Twi usually falls back and the app tells the learner so.
- Progress is local-first. Cloud saves are debounced, and signing in merges local + remote snapshots (maximum XP, union of cards/favourites, latest streak).
- No accounts, analytics or cookies are required to learn.
- The native app stores progress in AsyncStorage under `lingua.mobile.progress.v1`; the web app uses `localStorage`. Signing in merges those snapshots with the same `mergeProgress` rule, so a learner can move between web, iPhone and Android.

## Scripts

```bash
npm run dev        # start the dev server
npm run build      # production build
npm run start      # serve the production build
npm run check           # typecheck + content validation
npm run verify          # check + production build
npm run validate:content  # verify all 308 lessons, exercises and scheduler rules
npm run mobile          # Expo dev server
npm run mobile:web      # Expo web preview
npm run mobile:typecheck
```
