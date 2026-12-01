import Image from "next/image";
import Link from "next/link";
import { getTrendingArticles } from "@/lib/api/articles";
import { ArticleMeta } from "./article-meta";

export async function TrendingArticles({ excludeSlug }: { excludeSlug: string }) {
  const articles = await getTrendingArticles();
  const trending = articles.filter((article) => article.slug !== excludeSlug).slice(0, 4);

  return (
    <section aria-labelledby="trending-heading">
      <h2 id="trending-heading" className="border-b border-border pb-3 font-serif text-xl font-semibold">
        Trending
      </h2>
      <ol className="divide-y divide-border">
        {trending.map((article) => (
          <li key={article.id} className="group relative flex gap-4 py-4">
            <div className="relative aspect-square w-20 shrink-0 overflow-hidden rounded bg-muted">
              <Image src={article.image} alt="" fill sizes="80px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
              <h3 className="mt-1 font-serif leading-snug font-semibold">
                <Link href={`/articles/${article.slug}`} className="after:absolute after:inset-0 group-hover:underline">
                  {article.title}
                </Link>
              </h3>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

export function TrendingArticlesSkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      <div className="h-6 w-24 rounded bg-muted" />
      {Array.from({ length: 4 }, (_, index) => (
        <div key={index} className="flex gap-4">
          <div className="size-20 rounded bg-muted" />
          <div className="flex-1 space-y-2">
            <div className="h-3 w-1/2 rounded bg-muted" />
            <div className="h-4 rounded bg-muted" />
          </div>
        </div>
      ))}
    </div>
  );
}
