import Image from "next/image";
import Link from "next/link";
import type { Article } from "@/lib/api/articles";
import { ArticleMeta } from "./article-meta";

export function ArticleCard({ article }: { article: Article }) {
  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[16/10] overflow-hidden rounded-md bg-muted">
        <Image
          src={article.image}
          alt=""
          fill
          sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw"
          className="object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
      </div>
      <div className="mt-3">
        <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
      </div>
      <h3 className="mt-1.5 font-serif text-xl leading-snug font-semibold text-balance">
        <Link href={`/articles/${article.slug}`} className="after:absolute after:inset-0 group-hover:underline">
          {article.title}
        </Link>
      </h3>
      <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{article.excerpt}</p>
    </article>
  );
}

export function ArticleGrid({ children }: { children: React.ReactNode }) {
  return <div className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">{children}</div>;
}

export function ArticleGridSkeleton({ count }: { count: number }) {
  return (
    <ArticleGrid>
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="animate-pulse">
          <div className="aspect-[16/10] rounded-md bg-muted" />
          <div className="mt-3 h-3 w-1/3 rounded bg-muted" />
          <div className="mt-3 h-5 w-full rounded bg-muted" />
          <div className="mt-2 h-5 w-2/3 rounded bg-muted" />
        </div>
      ))}
    </ArticleGrid>
  );
}
