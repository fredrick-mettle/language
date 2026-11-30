import type { Metadata } from "next";

export const metadata: Metadata = {
  title: { default: "Languages", template: "%s · Lingua" },
  description:
    "Explore thirteen languages, their scripts, sounds and lesson paths.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
