import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArticleBody, ArticleBodySkeleton } from "@/components/article-body";
import { ArticleMeta } from "@/components/article-meta";
import { TrendingArticles, TrendingArticlesSkeleton } from "@/components/trending-articles";
import { getAllArticles, getArticle, getCategories } from "@/lib/api/articles";
import { getPublication } from "@/lib/api/publication";

type Params = PageProps<"/articles/[slug]">["params"];

export async function generateStaticParams() {
  const articles = await getAllArticles();
  return articles.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/articles/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const [article, publication, categories] = await Promise.all([getArticle(slug), getPublication(), getCategories()]);
  if (!article) notFound();
  const section = categories.find((category) => category.slug === article.category)?.name ?? article.category;

  return {
    title: article.title,
    description: article.excerpt,
    alternates: { canonical: `/articles/${article.slug}` },
    openGraph: {
      siteName: publication.publicationName,
      type: "article",
      url: `/articles/${article.slug}`,
      title: article.title,
      description: article.excerpt,
      publishedTime: article.publishedAt,
      authors: [article.author.name],
      section,
      tags: article.tags,
      images: [{ url: article.image, alt: article.title }],
    },
    twitter: { card: "summary_large_image", title: article.title, description: article.excerpt, images: [article.image] },
  };
}

export default function ArticlePage({ params }: PageProps<"/articles/[slug]">) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12 lg:grid lg:grid-cols-[minmax(0,1fr)_18rem] lg:gap-14">
      <Suspense fallback={<ArticleSkeleton />}>
        <Article params={params} />
      </Suspense>
      <aside className="mt-16 lg:mt-0">
        <div className="lg:sticky lg:top-24">
          <Suspense fallback={<TrendingArticlesSkeleton />}>
            <Trending params={params} />
          </Suspense>
        </div>
      </aside>
    </div>
  );
}

async function Article({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) notFound();

  return (
    <article className="min-w-0">
      <header className="max-w-3xl">
        <ArticleMeta category={article.category} publishedAt={article.publishedAt} />
        <h1 className="mt-3 font-serif text-3xl leading-tight font-semibold text-balance sm:text-5xl">{article.title}</h1>
        <p className="mt-4 text-lg text-muted-foreground sm:text-xl">{article.excerpt}</p>
        <div className="mt-6 flex items-center gap-3">
          {article.author.avatar ? (
            <Image src={article.author.avatar} alt="" width={40} height={40} className="size-10 rounded-full object-cover" />
          ) : (
            <span aria-hidden className="flex size-10 items-center justify-center rounded-full bg-muted text-sm font-semibold">
              {initials(article.author.name)}
            </span>
          )}
          <p className="text-sm">
            By <span className="font-semibold">{article.author.name}</span>
          </p>
        </div>
      </header>
      <div className="relative mt-8 aspect-[16/9] overflow-hidden rounded-lg bg-muted">
        <Image
          src={article.image}
          alt={article.title}
          fill
          loading="eager"
          fetchPriority="high"
          sizes="(min-width: 1152px) 800px, (min-width: 1024px) 70vw, 100vw"
          className="object-cover"
        />
      </div>
      <div className="mt-10 max-w-3xl">
        <Suspense fallback={<ArticleBodySkeleton />}>
          <ArticleBody content={article.content} />
        </Suspense>
      </div>
    </article>
  );
}

async function Trending({ params }: { params: Params }) {
  const { slug } = await params;
  const article = await getArticle(slug);
  if (!article) return null;
  return <TrendingArticles excludeId={article.id} />;
}

function initials(name: string) {
  return name
    .split(" ")
    .map((word) => word.charAt(0))
    .join("")
    .slice(0, 2);
}

function ArticleSkeleton() {
  return (
    <div className="animate-pulse" aria-hidden>
      <div className="h-3 w-40 rounded bg-muted" />
      <div className="mt-4 h-10 w-full rounded bg-muted" />
      <div className="mt-3 h-10 w-2/3 rounded bg-muted" />
      <div className="mt-8 aspect-[16/9] rounded-lg bg-muted" />
    </div>
  );
}
