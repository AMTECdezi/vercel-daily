import Link from "next/link";
import { formatDate } from "@/lib/format";

export function ArticleMeta({ category, publishedAt }: { category: string; publishedAt: string }) {
  return (
    <p className="flex flex-wrap items-center gap-x-2 text-xs text-muted-foreground">
      <Link
        href={`/search?category=${encodeURIComponent(category)}`}
        className="relative z-10 font-semibold tracking-wider text-accent uppercase hover:underline"
      >
        {category}
      </Link>
      <span aria-hidden>·</span>
      <time dateTime={publishedAt}>{formatDate(publishedAt)}</time>
    </p>
  );
}
