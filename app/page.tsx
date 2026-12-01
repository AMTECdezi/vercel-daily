import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard, ArticleGrid } from "@/components/article-card";
import { ArticleMeta } from "@/components/article-meta";
import { BreakingNewsBanner } from "@/components/breaking-news-banner";
import { getFeaturedArticles } from "@/lib/api/articles";
import { openGraphDefaults, SITE_DESCRIPTION } from "@/lib/site";

const title = "Vercel Daily: news for the people who build the web";

export const metadata: Metadata = {
  title: { absolute: title },
  description: SITE_DESCRIPTION,
  alternates: { canonical: "/" },
  openGraph: { ...openGraphDefaults, type: "website", url: "/", title, description: SITE_DESCRIPTION },
};

export default async function HomePage() {
  const [lead, ...rest] = await getFeaturedArticles();

  return (
    <>
      <BreakingNewsBanner />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <h1 className="sr-only">Vercel Daily</h1>
        {lead && (
          <section aria-labelledby="top-story" className="grid gap-6 lg:grid-cols-[3fr_2fr] lg:items-center lg:gap-10">
            <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-muted">
              <Image
                src={lead.image}
                alt={lead.title}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1152px) 660px, (min-width: 1024px) 58vw, 100vw"
                className="object-cover"
              />
            </div>
            <div>
              <p className="mb-3 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Top story</p>
              <h2 id="top-story" className="font-serif text-3xl leading-tight font-semibold text-balance sm:text-4xl lg:text-5xl">
                <Link href={`/articles/${lead.slug}`} className="hover:underline">
                  {lead.title}
                </Link>
              </h2>
              <p className="mt-4 text-lg text-muted-foreground">{lead.excerpt}</p>
              <div className="mt-4">
                <ArticleMeta category={lead.category} publishedAt={lead.publishedAt} />
              </div>
              <Link
                href={`/articles/${lead.slug}`}
                className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background hover:opacity-85"
              >
                Read the story
              </Link>
            </div>
          </section>
        )}

        <section aria-labelledby="featured" className="mt-16">
          <h2 id="featured" className="mb-6 border-b border-border pb-3 font-serif text-2xl font-semibold">
            Featured
          </h2>
          <ArticleGrid>
            {rest.slice(0, 6).map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </ArticleGrid>
        </section>
      </div>
    </>
  );
}
