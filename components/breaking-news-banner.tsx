import Link from "next/link";
import { getArticles, getBreakingNews } from "@/lib/api/articles";

export async function BreakingNewsBanner() {
  const [news, articles] = await Promise.all([getBreakingNews(), getArticles()]);
  const article = articles.find((candidate) => candidate.id === news.articleId);

  return (
    <aside aria-label="Breaking news" className="bg-breaking text-white">
      <div className="mx-auto flex max-w-6xl items-start gap-3 px-4 py-2.5 text-sm sm:items-center sm:px-6">
        <span className="mt-0.5 shrink-0 rounded-sm bg-white/15 px-2 py-0.5 text-xs font-semibold tracking-wider uppercase sm:mt-0">
          {news.urgent ? "Breaking" : "Latest"}
        </span>
        <p className="line-clamp-2 min-w-0 sm:line-clamp-1">
          {article ? (
            <Link href={`/articles/${article.slug}`} className="font-semibold underline-offset-2 hover:underline">
              {news.headline}
            </Link>
          ) : (
            <span className="font-semibold">{news.headline}</span>
          )}
          <span className="max-sm:hidden"> · {news.summary}</span>
        </p>
      </div>
    </aside>
  );
}
