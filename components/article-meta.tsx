import Link from "next/link";
import { getCategories } from "@/lib/api/articles";
import { formatDate } from "@/lib/format";

export async function ArticleMeta({ category, publishedAt }: { category: string; publishedAt: string }) {
  const categories = await getCategories();
  const name = categories.find(({ slug }) => slug === category)?.name ?? category;

  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      <Link
        href={`/search?category=${encodeURIComponent(category)}`}
        className="relative z-10 font-semibold tracking-wider text-accent uppercase hover:underline"
      >
        {name}
      </Link>
      <span aria-hidden>·</span>
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
    </p>
  );
}
