import data from "./mock-data.json";

const MOCK_TOKEN_PREFIX = "mock_";

type Article = (typeof data.articles)[number];

function ok(payload: unknown, init?: ResponseInit) {
  return Response.json({ success: true, data: payload }, init);
}

function error(status: number, message: string) {
  return Response.json({ success: false, error: { code: String(status), message } }, { status });
}

function summary({ id, slug, title, excerpt, category, publishedAt, image, featured }: Article) {
  return { id, slug, title, excerpt, category, publishedAt, image, featured };
}

export async function mockApi(path: string, init: RequestInit = {}): Promise<Response> {
  const url = new URL(path, "http://mock.local");
  const method = init.method ?? "GET";
  const token = new Headers(init.headers).get("x-subscription-token");

  if (url.pathname === "/subscription/create" && method === "POST") {
    const created = `${MOCK_TOKEN_PREFIX}${crypto.randomUUID()}`;
    return ok({ isSubscribed: false }, { headers: { "x-subscription-token": created } });
  }

  if (url.pathname === "/subscription") {
    if (!token?.startsWith(MOCK_TOKEN_PREFIX)) return error(401, "Invalid subscription token");
    return ok({ isSubscribed: method !== "DELETE" });
  }

  if (method !== "GET") return error(405, "Method not allowed");

  if (url.pathname === "/breaking-news") return ok(data.breakingNews);

  if (url.pathname === "/articles") {
    const featuredOnly = url.searchParams.get("featured") === "true";
    return ok(data.articles.filter((article) => !featuredOnly || article.featured).map(summary));
  }

  if (url.pathname === "/articles/trending") {
    return ok(data.articles.filter((article) => data.trendingIds.includes(article.id)));
  }

  const slug = url.pathname.match(/^\/articles\/([^/]+)$/)?.[1];
  const article = slug && data.articles.find((candidate) => candidate.slug === decodeURIComponent(slug));
  if (article) return ok(article);

  return error(404, `No mock route for ${method} ${url.pathname}`);
}
