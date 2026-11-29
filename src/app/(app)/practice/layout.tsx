import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Practice",
  description:
    "Review due cards, take a quick quiz or drill your favourites.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
