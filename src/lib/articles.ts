import fs from "fs";
import path from "path";
import matter from "gray-matter";
import readingTime from "reading-time";
import { Article, ArticleFrontmatter } from "./types";

const articlesDirectory = path.join(process.cwd(), "content/articles");

function ensureDirectory() {
  if (!fs.existsSync(articlesDirectory)) {
    fs.mkdirSync(articlesDirectory, { recursive: true });
  }
}

/** YAML turns an unquoted date or timestamp into a Date. Put it back to text. */
function plainDates(data: Record<string, unknown>): ArticleFrontmatter {
  const out = { ...data };
  for (const key of ["date", "updatedAt", "correctedAt", "statsVerifiedAt"]) {
    const value = out[key];
    if (value instanceof Date) {
      const iso = value.toISOString();
      out[key] = key === "date" ? iso.slice(0, 10) : iso;
    }
  }
  return out as unknown as ArticleFrontmatter;
}

function readArticle(filename: string): Article {
  const file = fs.readFileSync(path.join(articlesDirectory, filename), "utf8");
  const { data, content } = matter(file);
  return {
    ...plainDates(data),
    slug: filename.replace(/\.mdx$/, ""),
    content,
    readingTime: readingTime(content).text,
  };
}

// Reports cannot change within a deployment, so production reads them once.
// Without this every /reports request parsed the whole archive several times.
let cached: Article[] | undefined;

export function getAllArticles(): Article[] {
  if (process.env.NODE_ENV !== "production") return loadArticles();
  cached ??= loadArticles();
  return [...cached];
}

function loadArticles(): Article[] {
  ensureDirectory();
  return fs
    .readdirSync(articlesDirectory)
    .filter((f) => f.endsWith(".mdx"))
    .map(readArticle)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
}

export function getArticleBySlug(slug: string): Article | undefined {
  ensureDirectory();
  const filename = `${slug}.mdx`;
  if (!fs.existsSync(path.join(articlesDirectory, filename))) return undefined;
  return readArticle(filename);
}

export function getArticlesByCategory(category: string): Article[] {
  return getAllArticles().filter((a) => a.category === category);
}

export function getFeaturedArticles(): Article[] {
  return getAllArticles()
    .filter((a) => a.featured)
    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    .slice(0, 1);
}

export function getAllCategories(): string[] {
  const articles = getAllArticles();
  return [...new Set(articles.map((a) => a.category))];
}

export function getAllTags(): string[] {
  const articles = getAllArticles();
  const tags = articles.flatMap((a) => a.tags || []);
  return [...new Set(tags)];
}

export function getAllSubcategories(category?: string): string[] {
  const articles = category
    ? getArticlesByCategory(category)
    : getAllArticles();
  const subs = articles
    .map((a) => a.subcategory)
    .filter((s): s is string => !!s);
  return [...new Set(subs)].sort();
}

/**
 * An article stripped of its body, for passing to client components that
 * only render cards. Sending every report's full text to the browser made
 * /reports and /football well over 1MB and slow to open.
 */
export function toCard(article: Article): Article {
  return { ...article, content: "" };
}
