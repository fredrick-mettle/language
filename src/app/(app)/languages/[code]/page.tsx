import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LanguageDetail } from "@/components/language-detail";
import { getLanguage, languages } from "@/lib/content";

export function generateStaticParams() {
  return languages.map((language) => ({ code: language.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const language = getLanguage(code);
  if (!language) return { title: "Language not found" };
  return {
    title: `Learn ${language.name}`,
    description: language.description,
  };
}

export default async function LanguagePage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const language = getLanguage(code);
  if (!language) notFound();
  return <LanguageDetail language={language} />;
}
