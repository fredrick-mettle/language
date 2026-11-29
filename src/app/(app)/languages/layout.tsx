import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Languages",
  description:
    "Explore six languages, their scripts, sounds and lesson paths.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
