import "@fontsource-variable/inter";
import "@fontsource-variable/outfit";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type { Metadata, Viewport } from "next";
import { ProgressProvider } from "@/components/progress-provider";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://lingua-two-xi.vercel.app"
  ),
  title: {
    default: "Lingua — learn a language, one small win at a time",
    template: "%s · Lingua",
  },
  description:
    "Learn Spanish, French, German, Italian, Portuguese, Japanese, Korean, Mandarin, Hindi, Arabic, Swahili and Twi through short, audio-rich lessons, plus an English word-power course. Free, no sign-up required.",
  applicationName: "Lingua",
  keywords: [
    "language learning",
    "learn Spanish",
    "learn French",
    "learn Japanese",
    "learn Arabic",
    "learn Swahili",
    "learn Twi",
    "learn German",
    "learn Italian",
    "learn Portuguese",
    "learn Korean",
    "learn Mandarin",
    "learn Hindi",
    "flashcards",
    "spaced repetition",
  ],
  twitter: {
    card: "summary_large_image",
    title: "Lingua — the whole world is a conversation",
    description:
      "Thirteen languages, seventy-eight short lessons, audio pronunciation and smart reviews. Start with one small win today.",
  },
  openGraph: {
    title: "Lingua — the whole world is a conversation",
    description:
      "Thirteen languages, seventy-eight short lessons, audio pronunciation and smart reviews. Start with one small win today.",
    type: "website",
    siteName: "Lingua",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#0a0b0f" },
    { media: "(prefers-color-scheme: light)", color: "#f6f4ed" },
  ],
  width: "device-width",
  initialScale: 1,
};

const themeScript = `try{var raw=localStorage.getItem("lingua.progress.v1");if(raw){var p=JSON.parse(raw);if(p&&p.settings&&p.settings.theme==="light"){document.documentElement.dataset.theme="light"}}}catch(e){}`;

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-theme="dark" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body>
        <ProgressProvider>{children}</ProgressProvider>
      </body>
    </html>
  );
}
