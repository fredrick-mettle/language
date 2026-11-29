import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Phrasebook",
  description:
    "Every word and phrase in Lingua, with audio and favourites.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
