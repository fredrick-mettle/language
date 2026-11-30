import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Today",
  description:
    "Your daily plan, streak and next lesson in Lingua.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
