import type { Metadata } from "next";
import { Suspense } from "react";
import { ArticleCard, ArticleGrid, ArticleGridSkeleton } from "@/components/article-card";
import { SearchForm, SearchFormSkeleton } from "@/components/search-form";
import { getCategories, searchArticles, SEARCH_RESULT_LIMIT } from "@/lib/api/articles";
import { openGraphDefaults } from "@/lib/site";

const description = "Search every Vercel Daily story by keyword and category.";

export const metadata: Metadata = {
  title: "Search",
  description,
  alternates: { canonical: "/search" },
  openGraph: { ...openGraphDefaults, type: "website", url: "/search", title: "Search | Vercel Daily", description },
};

export default async function SearchPage({ searchParams }: PageProps<"/search">) {
  const categories = await getCategories();

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <h1 className="font-serif text-3xl font-semibold sm:text-4xl">Search</h1>
      <Suspense
        fallback={
          <>
            <SearchFormSkeleton />
            <ArticleGridSkeleton count={SEARCH_RESULT_LIMIT} />
          </>
        }
      >
        <SearchForm categories={categories}>
          <SearchResults searchParams={searchParams} />
        </SearchForm>
      </Suspense>
    </div>
  );
}

function firstValue(value: string | string[] | undefined): string {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

async function SearchResults({ searchParams }: { searchParams: PageProps<"/search">["searchParams"] }) {
  const params = await searchParams;
  const query = firstValue(params.q);
  const category = firstValue(params.category);
  const articles = await searchArticles({ query, category });
  const isFiltered = Boolean(query || category);

  return (
    <section aria-labelledby="results-heading">
      <h2 id="results-heading" aria-live="polite" className="mb-6 text-sm text-muted-foreground">
        {isFiltered ? describeResults({ count: articles.length, query, category }) : "Latest articles"}
      </h2>
      {articles.length > 0 ? (
        <ArticleGrid>
          {articles.map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </ArticleGrid>
      ) : (
        <div className="rounded-xl border border-dashed border-border px-6 py-16 text-center">
          <p className="font-serif text-xl font-semibold">No articles found</p>
          <p className="mt-2 text-muted-foreground">Try a different keyword or choose another category.</p>
        </div>
      )}
    </section>
  );
}

function describeResults({ count, query, category }: { count: number; query: string; category: string }) {
  const matches = count === 1 ? "1 article" : `${count} articles`;
  const scope = [query && `matching “${query}”`, category && `in ${category}`].filter(Boolean).join(" ");
  return `${matches} ${scope}`;
}
