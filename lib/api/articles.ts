import "server-only";

import { cacheLife, cacheTag } from "next/cache";
import { z } from "zod";
import { apiFetch, ApiError, getData, parseData } from "./client";

const contentBlockSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("paragraph"), text: z.string() }),
  z.object({ type: z.literal("heading"), level: z.union([z.literal(2), z.literal(3)]), text: z.string() }),
  z.object({ type: z.literal("blockquote"), text: z.string() }),
  z.object({ type: z.literal("unordered-list"), items: z.array(z.string()) }),
  z.object({ type: z.literal("ordered-list"), items: z.array(z.string()) }),
  z.object({
    type: z.literal("image"),
    src: z.union([z.url(), z.literal("")]),
    alt: z.string(),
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
  author: z.object({ name: z.string(), avatar: z.string() }),
  tags: z.array(z.string()),
});

const articlePageSchema = z.object({
  data: z.array(articleSchema),
  meta: z.object({ pagination: z.object({ page: z.number().int(), hasNextPage: z.boolean() }) }),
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

const categorySchema = z.object({ slug: z.string(), name: z.string(), articleCount: z.number().int() });

export type Article = z.infer<typeof articleSchema>;
export type ArticleDetail = z.infer<typeof articleDetailSchema>;
export type ContentBlock = z.infer<typeof contentBlockSchema>;
export type BreakingNews = z.infer<typeof breakingNewsSchema>;
export type Category = z.infer<typeof categorySchema>;

export async function getAllArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  const articles: Article[] = [];
  for (let page = 1; ; page++) {
    const path = `/articles?limit=100&page=${page}`;
    const response = await apiFetch(path);
    if (!response.ok) throw new ApiError(path, response.status);
    const { data, meta } = articlePageSchema.parse(await response.json());
    articles.push(...data);
    if (!meta.pagination.hasNextPage) return articles;
  }
}

export async function getFeaturedArticles(): Promise<Article[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles");
  return getData("/articles?featured=true&limit=12", z.array(articleSchema));
}

export async function getArticle(idOrSlug: string): Promise<ArticleDetail | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("articles", `article:${idOrSlug}`);
  const path = `/articles/${encodeURIComponent(idOrSlug)}`;
  const response = await apiFetch(path);
  if (response.status === 404) return null;
  if (!response.ok) throw new ApiError(path, response.status);
  return parseData(response, articleDetailSchema);
}

export async function getTrendingArticles(excludeId: string): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("trending");
  return getData(`/articles/trending?exclude=${encodeURIComponent(excludeId)}`, z.array(articleSchema));
}

export async function getBreakingNews(): Promise<BreakingNews> {
  "use cache";
  cacheLife("minutes");
  cacheTag("breaking-news");
  return getData("/breaking-news", breakingNewsSchema);
}

export async function getCategories(): Promise<Category[]> {
  "use cache";
  cacheLife("days");
  cacheTag("categories");
  return getData("/categories", z.array(categorySchema));
}

export const SEARCH_RESULT_LIMIT = 5;

export async function searchArticles({ query, category }: { query: string; category: string }): Promise<Article[]> {
  "use cache";
  cacheLife("minutes");
  cacheTag("articles");
  const params = new URLSearchParams({ limit: String(SEARCH_RESULT_LIMIT) });
  if (query) params.set("search", query);
  if (category) params.set("category", category);
  return getData(`/articles?${params}`, z.array(articleSchema));
}
