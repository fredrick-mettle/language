import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LessonPlayer } from "@/components/lesson-player";
import { getLanguage, getLesson, languages } from "@/lib/content";

export function generateStaticParams() {
  return languages.flatMap((language) =>
    language.lessons.map((lesson) => ({
      code: language.code,
      lessonId: lesson.id,
    }))
  );
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string; lessonId: string }>;
}): Promise<Metadata> {
  const { code, lessonId } = await params;
  const language = getLanguage(code);
  const lesson = getLesson(code, lessonId);
  if (!language || !lesson) return { title: "Lesson not found" };
  return {
    title: `${lesson.title} — ${language.name}`,
    description: lesson.description,
  };
}

export default async function LessonPage({
  params,
}: {
  params: Promise<{ code: string; lessonId: string }>;
}) {
  const { code, lessonId } = await params;
  const language = getLanguage(code);
  const lesson = getLesson(code, lessonId);
  if (!language || !lesson) notFound();
  return <LessonPlayer language={language} lesson={lesson} />;
}
