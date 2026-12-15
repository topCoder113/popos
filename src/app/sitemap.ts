import type { MetadataRoute } from "next";
import { researchArticles } from "@/data/researchArticles";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://cliniq.ai";
  const now = new Date();

  const staticRoutes = [
    "",
    "/platform",
    "/platform/nlp-extraction",
    "/platform/auditable-rag",
    "/platform/mlops-deployment",
    "/solutions/medical-informatics",
    "/solutions/enterprise-automation",
    "/governance",
    "/about",
    "/research",
    "/docs",
    "/sandbox",
  ];

  return [
    ...staticRoutes.map((route) => ({
      url: `${baseUrl}${route}`,
      lastModified: now,
      changeFrequency: route === "" ? ("weekly" as const) : ("monthly" as const),
      priority: route === "" ? 1 : route === "/research" ? 0.8 : 0.9,
    })),
    ...researchArticles.map((article) => ({
      url: `${baseUrl}/research/${article.slug}`,
      lastModified: new Date(`${article.publishedAt}T12:00:00`),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  ];
}
