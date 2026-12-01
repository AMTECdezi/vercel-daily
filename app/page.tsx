import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArticleCard, ArticleGrid } from "@/components/article-card";
import { BreakingNewsBanner } from "@/components/breaking-news-banner";
import { getFeaturedArticles } from "@/lib/api/articles";
import { getPublication } from "@/lib/api/publication";

export async function generateMetadata(): Promise<Metadata> {
  const { publicationName, seo } = await getPublication();
  return {
    title: { absolute: seo.defaultTitle },
    description: seo.defaultDescription,
    alternates: { canonical: "/" },
    openGraph: { siteName: publicationName, type: "website", url: "/", title: seo.defaultTitle, description: seo.defaultDescription },
  };
}

export default async function HomePage() {
  const [{ publicationName, seo }, featured] = await Promise.all([getPublication(), getFeaturedArticles()]);
  const [lead] = featured;

  return (
    <>
      <BreakingNewsBanner />
      <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
        <section aria-labelledby="hero-heading" className="grid gap-8 lg:grid-cols-[2fr_3fr] lg:items-center lg:gap-12">
          <div>
            <h1 id="hero-heading" className="font-serif text-4xl leading-tight font-semibold text-balance sm:text-5xl lg:text-6xl">
              {publicationName}
            </h1>
            <p className="mt-4 text-lg text-muted-foreground sm:text-xl">{seo.defaultDescription}</p>
            <Link
              href="/search"
              className="mt-6 inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background hover:opacity-85"
            >
              Browse all stories
            </Link>
          </div>
          {lead && (
            <Link href={`/articles/${lead.slug}`} className="group block">
              <div className="relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-muted">
                <Image
                  src={lead.image}
                  alt={lead.title}
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1152px) 660px, (min-width: 1024px) 58vw, 100vw"
                  className="object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                />
              </div>
              <p className="mt-4 text-xs font-semibold tracking-widest text-muted-foreground uppercase">Top story</p>
              <p className="mt-1 font-serif text-xl leading-snug font-semibold text-balance group-hover:underline sm:text-2xl">
                {lead.title}
              </p>
            </Link>
          )}
        </section>

        <section aria-labelledby="featured" className="mt-16">
          <h2 id="featured" className="mb-6 border-b border-border pb-3 font-serif text-2xl font-semibold">
            Featured
          </h2>
          <ArticleGrid>
            {featured.map((article) => (
              <ArticleCard key={article.id} article={article} />
            ))}
          </ArticleGrid>
        </section>
      </div>
    </>
  );
}
