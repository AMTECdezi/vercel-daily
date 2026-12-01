"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useTransition } from "react";
import type { Category } from "@/lib/api/articles";

const MIN_QUERY_LENGTH = 3;
const DEBOUNCE_MS = 300;

export function SearchForm({ categories, children }: { categories: Category[]; children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const queryRef = useRef<HTMLInputElement>(null);
  const categoryRef = useRef<HTMLSelectElement>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(undefined);

  const query = searchParams.get("q") ?? "";
  const category = searchParams.get("category") ?? "";

  useEffect(() => {
    if (queryRef.current && document.activeElement !== queryRef.current) queryRef.current.value = query;
    if (categoryRef.current) categoryRef.current.value = category;
  }, [query, category]);

  useEffect(() => () => clearTimeout(debounceRef.current), []);

  function search(next: { q: string; category: string }) {
    clearTimeout(debounceRef.current);
    const params = new URLSearchParams();
    if (next.q) params.set("q", next.q);
    if (next.category) params.set("category", next.category);
    const href = params.size > 0 ? `${pathname}?${params}` : pathname;
    startTransition(() => router.replace(href, { scroll: false }));
  }

  function currentValues() {
    return { q: queryRef.current?.value.trim() ?? "", category: categoryRef.current?.value ?? "" };
  }

  function handleQueryChange() {
    clearTimeout(debounceRef.current);
    const next = currentValues();
    if (next.q === "") return search(next);
    if (next.q.length < MIN_QUERY_LENGTH) return;
    debounceRef.current = setTimeout(() => search(next), DEBOUNCE_MS);
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    search(currentValues());
  }

  return (
    <>
      <form action="/search" role="search" onSubmit={handleSubmit} className="mt-6 mb-10 flex flex-col gap-3 sm:flex-row">
        <label className="relative flex-1">
          <span className="sr-only">Search articles</span>
          <input
            ref={queryRef}
            name="q"
            type="search"
            defaultValue={query}
            onChange={handleQueryChange}
            placeholder="Search articles…"
            autoComplete="off"
            className="h-12 w-full rounded-full border border-border bg-background px-5 pr-12 text-base outline-none focus:border-foreground"
          />
          {isPending && (
            <span
              aria-hidden
              className="absolute top-1/2 right-4 size-5 -translate-y-1/2 animate-spin rounded-full border-2 border-border border-t-foreground"
            />
          )}
        </label>
        <label className="sm:w-56">
          <span className="sr-only">Category</span>
          <select
            ref={categoryRef}
            name="category"
            defaultValue={category}
            onChange={() => search(currentValues())}
            className="h-12 w-full rounded-full border border-border bg-background px-5 text-base outline-none focus:border-foreground"
          >
            <option value="">All categories</option>
            {categories.map(({ slug, name }) => (
              <option key={slug} value={slug}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button type="submit" className="h-12 rounded-full bg-foreground px-6 font-medium text-background hover:opacity-85">
          Search
        </button>
      </form>
      <p role="status" className="sr-only">
        {isPending ? "Searching…" : ""}
      </p>
      <div aria-busy={isPending} className="transition-opacity aria-busy:opacity-50">
        {children}
      </div>
    </>
  );
}

export function SearchFormSkeleton() {
  return <div aria-hidden className="mt-6 mb-10 h-12 animate-pulse rounded-full bg-muted" />;
}
