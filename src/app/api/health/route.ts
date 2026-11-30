import { languages, totalLessons, totalPhrases } from "@/lib/content";

export function GET() {
  return Response.json(
    {
      status: "ok",
      app: "lingua",
      version: "1.0.0",
      languages: languages.length,
      lessons: totalLessons,
      phrases: totalPhrases,
      time: new Date().toISOString(),
    },
    { headers: { "Cache-Control": "no-store" } }
  );
}
