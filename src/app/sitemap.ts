import type { MetadataRoute } from "next";
import { languages } from "@/lib/content";

const baseUrl =
  process.env.NEXT_PUBLIC_SITE_URL ?? "https://lingua-two-xi.vercel.app";

export default function sitemap(): MetadataRoute.Sitemap {
  const staticPages = [
    "",
    "/languages",
    "/learn",
    "/phrasebook",
    "/practice",
    "/privacy",
    "/terms",
  ];

  return [
    ...staticPages.map((path) => ({
      url: `${baseUrl}${path}`,
      lastModified: new Date(),
      changeFrequency: (path === "" ? "weekly" : "monthly") as
        | "weekly"
        | "monthly",
      priority: path === "" ? 1 : 0.7,
    })),
    ...languages.map((language) => ({
      url: `${baseUrl}/languages/${language.code}`,
      lastModified: new Date(),
      changeFrequency: "monthly" as const,
      priority: 0.8,
    })),
    ...languages.flatMap((language) =>
      language.lessons.map((lesson) => ({
        url: `${baseUrl}/lesson/${language.code}/${lesson.id}`,
        lastModified: new Date(),
        changeFrequency: "monthly" as const,
        priority: 0.6,
      }))
    ),
  ];
}
