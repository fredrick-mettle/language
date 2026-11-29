import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Profile",
  description:
    "Your XP, streak, achievements and review forecast.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}
