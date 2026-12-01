import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiError, getData, parseData } from "./client";

const contentBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("paragraph"), text: z.string() }),
  z.object({ type: z.literal("heading"), level: z.number().int().min(2).max(6), text: z.string() }),
  z.object({ type: z.literal("unordered-list"), items: z.array(z.string()) }),
  z.object({ type: z.literal("ordered-list"), items: z.array(z.string()) }),
  z.object({
    type: z.literal("image"),
    src: z.url(),
    alt: z.string().default(""),
    caption: z.string().optional(),
  }),
]);

const articleSchema = z.object({
  id: z.string(),
  slug: z.string(),
  title: z.string(),
  excerpt: z.string(),
  category: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  image: z.url(),
  featured: z.boolean(),
});

const articleDetailSchema = articleSchema.extend({
  content: z.array(contentBlockSchema),
  author: z.object({ name: z.string(), avatar: z.url() }),
  tags: z.array(z.string()),
});

const breakingNewsSchema = z.object({
  id: z.string(),
  headline: z.string(),
  summary: z.string(),
  articleId: z.string(),
  category: z.string(),
  publishedAt: z.iso.datetime({ offset: true }),
  urgent: z.boolean(),
});

export type Article = z.infer<typeof articleSchema>;
export type ArticleDetail = z.infer<typeof articleDetailSchema>;
export type ContentBlock = z.infer<typeof contentBlockSchema>;
export type BreakingNews = z.infer<typeof breakingNewsSchema>;

const byNewest = (a: Article, b: Article) => b.publishedAt.localeCompare(a.publishedAt);

export async function getArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const articles = await getData("/articles", z.array(articleSchema));
  return articles.toSorted(byNewest);
}

export async function getFeaturedArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const articles = await getData("/articles?featured=true", z.array(articleSchema));
  return articles.toSorted(byNewest);
}

export async function getArticle(slug: string): Promise<ArticleDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles", `article:${slug}`);
  const path = `/articles/${encodeURIComponent(slug)}`;
  const response = await apiFetch(path);
  if (response.status === 404) return null;
  if (!response.ok) throw new ApiError(path, response.status);
  return parseData(response, articleDetailSchema);
}

export async function getTrendingArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("trending");
  return getData("/articles/trending", z.array(articleSchema));
}

export async function getBreakingNews(): Promise<BreakingNews> {
  "use cache";
  cacheLife("minutes");
  cacheTag("breaking-news");
  return getData("/breaking-news", breakingNewsSchema);
}

export async function getCategories(): Promise<string[]> {
  const articles = await getArticles();
  return [...new Set(articles.map((article) => article.category))].toSorted();
}

export const SEARCH_RESULT_LIMIT = 5;

export async function searchArticles({
  query,
  category,
}: {
  query: string;
  category: string;
}): Promise<Article[]> {
  const articles = await getArticles();
  const needle = query.toLowerCase();
  return articles
    .filter((article) => !category || article.category === category)
    .filter(
      (article) =>
        !needle ||
        article.title.toLowerCase().includes(needle) ||
        article.excerpt.toLowerCase().includes(needle),
    )
    .slice(0, SEARCH_RESULT_LIMIT);
}
