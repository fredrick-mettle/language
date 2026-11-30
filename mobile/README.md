# Lingua for iOS & Android

The native app, built with **Expo SDK 58 / React Native 0.88** and **Expo Router**. It reuses the web app's content, exercise generator and progress model, and rebuilds the UI with native components, native text-to-speech and on-device storage.

## Run it

```bash
cd mobile
npm install
npm start          # Expo dev server (scan the QR code with Expo Go)
npm run ios        # iOS simulator (macOS)
npm run android    # Android emulator/device
npm run web        # browser preview of the native UI
```

Type-check and sanity-check bundles:

```bash
npm run typecheck
npx expo export --platform ios --platform android
```

From the repo root: `npm run mobile`, `npm run mobile:web`, `npm run mobile:typecheck`.

## What is implemented

- **13 courses / 308 lessons / 2,035 phrases** — the same curriculum as the web app, imported directly from `../src/lib`.
- **Lesson player** with choose, listen, type and build exercises, hints, feedback, results, retry and XP.
- **Native audio** through `expo-speech`; every device voice is used, with a slow mode and the same Twi fallback note as web.
- **Progress and streaks** persisted with AsyncStorage, using the web's SM-2-style scheduler and achievements. No account required.
- **Optional Supabase account sync** — email/password sign-in, a private profile row, and the same merge rule as the web app. Local progress always works; sync is additive.
- **Practice** deck with due cards, new words and saved phrases; Again/Good/Easy ratings.
- **Searchable phrasebook** across every course, with favourites and audio.
- **Profile** with editable name, daily goal, dark/light theme, audio preferences, achievements and reset.
- **Course pages** grouped by CEFR level, with progress, script guide and cultural notes.
- App icon, adaptive Android icon, splash screen and EAS build profiles.

## Shared core (no duplication)

`src/lib/content`, `src/lib/exercises.ts`, `src/lib/progress.ts`, `src/lib/study.ts` and `src/lib/utils.ts` are framework-free. The mobile app re-exports them from `mobile/src/data.ts`:

```ts
export * from "../../src/lib/content";
export * from "../../src/lib/progress";
export * from "../../src/lib/study";
export { buildLessonExercises, isAnswerCorrect } from "../../src/lib/exercises";
```

`metro.config.js` adds `../src` to `watchFolders`, so Metro resolves and hot-reloads the shared modules outside the `mobile/` root. Nothing in those files needs `window`, `document`, Next.js or a browser API. Platform-specific pieces live only in the mobile app:

| Concern | Web | Mobile |
| --- | --- | --- |
| Speech | `src/lib/tts.ts` (Web Speech) | `mobile/src/speech.ts` (`expo-speech`) |
| Persistence | `localStorage` + Supabase | AsyncStorage (`lingua.mobile.progress.v1`) |
| Routing | Next.js App Router | Expo Router |
| Styles | Tailwind tokens | `mobile/src/theme.tsx`, same palette |
| Auth/sync | Supabase browser client | Supabase RN client + AsyncStorage session |

The root `tsconfig.json` excludes `mobile`, so the Next.js typecheck/build stays independent.

## Structure

```
mobile/
  app/
    _layout.tsx              fonts, theme, progress providers, stack
    (tabs)/                  Learn · Languages · Practice · Phrasebook · You
    course/[code].tsx        course detail, CEFR path, script, culture
    lesson/[code]/[lessonId] lesson player
    practice/session.tsx     flashcard review
    account.tsx              sign in, sign up, sync status
  src/
    data.ts                  shared-core re-exports
    supabase.ts              optional client + profile reads/writes
    theme.tsx                dark/light palette + persisted theme
    progress-store.tsx       AsyncStorage progress + auth/sync provider
    speech.ts                expo-speech helper
    ui.tsx                   buttons, cards, marks, progress bars, text
    components/course.tsx    course cards, continue hero, lesson rows
  assets/images/             icon, adaptive icon, splash, favicon
  app.json                   bundle ids, icons, splash, web config
  eas.json                   preview + production build profiles
```

## Accounts and cloud sync

Cloud sync is optional and off by default. Copy the public Supabase settings into a local env file:

```bash
cp .env.example .env.local
```

```bash
EXPO_PUBLIC_SUPABASE_URL=https://<project-ref>.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon-or-publishable-key>
```

Restart the dev server after changing them. The anon/publishable key is designed to be public; row-level security on `public.profiles` protects each learner's row. The app creates no account unless the learner signs in, and the local snapshot remains authoritative offline.

For EAS builds, provide the same variables in the build environment (EAS dashboard → Environment variables, or `eas env:create`). Without them the build still works fully offline and the account screen explains that sync is not configured.

On first sign-in the app merges local and remote progress with `mergeProgress` (best score, union of cards/favourites, latest streak), then debounced saves follow every change.

## Builds

The app uses the managed workflow (no checked-in `ios/` or `android/` folders). Signed builds require the maintainer's **Expo**, **Apple Developer** and **Google Play** accounts.

```bash
npm install -g eas-cli
cd mobile
eas login
eas init                   # links the app to an EAS project and adds extra.eas.projectId
eas build --profile preview --platform all
eas build --profile production --platform all
```

- iOS bundle id: `com.fredrickmettle.lingua`
- Android package: `com.fredrickmettle.lingua`
- Preview Android builds are APKs (`buildType: apk`) for sideloading; production uses AABs for Play.
- `eas submit --platform ios` / `--platform android` after the first build. TestFlight and Play internal testing are the next release steps.

## Next phases

1. **Notifications** — a gentle daily reminder via `expo-notifications`, respecting the goal/streak.
2. **Password reset** — deep-link handling back into `lingua://account`.
3. **Device QA** — iOS + Android, small phones, RTL (Arabic), font scaling and offline mode.
4. **Store assets** — screenshots, preview video, privacy policy URL, store copy.

The web app remains the source of truth for content. Adding a lesson or word to `src/lib/content` automatically appears in both apps.
