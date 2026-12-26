import { MetadataRoute } from "next";
import { getAllArticles } from "@/lib/articles";
import { isTimestamp } from "@/lib/uk-time";

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = "https://cuvasports.com";
  const articles = getAllArticles();

  const articleUrls = articles.map((article) => ({
    url: `${siteUrl}/reports/${article.slug}`,
    lastModified: new Date(isTimestamp(article.updatedAt) ? article.updatedAt : article.date),
    changeFrequency: "weekly" as const,
    priority: 0.8,
  }));

  return [
    { url: siteUrl, lastModified: new Date(), changeFrequency: "daily", priority: 1 },
    { url: `${siteUrl}/reports`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/football`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/cricket`, lastModified: new Date(), changeFrequency: "daily", priority: 0.9 },
    { url: `${siteUrl}/about`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/contact`, lastModified: new Date(), changeFrequency: "monthly", priority: 0.5 },
    { url: `${siteUrl}/privacy`, changeFrequency: "yearly", priority: 0.3 },
    ...articleUrls,
  ];
}
