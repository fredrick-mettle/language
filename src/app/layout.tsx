import "@fontsource-variable/inter";
import "@fontsource-variable/outfit";
import "@fontsource/instrument-serif/400.css";
import "@fontsource/instrument-serif/400-italic.css";
import type { Metadata, Viewport } from "next";
import { ProgressProvider } from "@/components/progress-provider";
import { totalLessons, totalPhrases } from "@/lib/content";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_SITE_URL ?? "https://lingua-two-xi.vercel.app"
  ),
  title: {
    default: "Lingua — learn a language, one small win at a time",
    template: "%s · Lingua",
  },
  description: `Learn thirteen languages through ${totalLessons} audio-rich lessons and ${totalPhrases.toLocaleString()} words and phrases, from A1 beginner to C2 mastery. Free, no sign-up required.`,
  applicationName: "Lingua",
  icons: {
    icon: [
      { url: "/icon.svg", type: "image/svg+xml" },
      { url: "/icon-192.png", sizes: "192x192", type: "image/png" },
      { url: "/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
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
    description: `Thirteen languages, ${totalLessons} lessons from A1 to C2, audio pronunciation and smart reviews. Start with one small win today.`,
  },
  robots: { index: true, follow: true },
  openGraph: {
    title: "Lingua — the whole world is a conversation",
    description: `Thirteen languages, ${totalLessons} lessons from A1 to C2, audio pronunciation and smart reviews. Start with one small win today.`,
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

const themeScript = `try{var raw=localStorage.getItem("lingua.progress.v1");var th="dark";if(raw){var p=JSON.parse(raw);if(p&&p.settings&&p.settings.theme==="light"){th="light"}}if(th==="light"){document.documentElement.dataset.theme="light"}var color=th==="light"?"#f6f4ed":"#0a0b0f";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.setAttribute("content",color)})}catch(e){}`;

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
