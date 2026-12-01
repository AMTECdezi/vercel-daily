import Link from "next/link";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl px-4 py-24 text-center">
      <p className="text-xs font-semibold tracking-widest text-accent uppercase">404</p>
      <h1 className="mt-3 font-serif text-4xl font-semibold">We couldn’t find that page</h1>
      <p className="mt-4 text-muted-foreground">The story may have moved, or the link may be mistyped.</p>
      <div className="mt-8 flex justify-center gap-3">
        <Link href="/" className="inline-flex h-11 items-center rounded-full bg-foreground px-5 text-sm font-medium text-background">
          Go to the homepage
        </Link>
        <Link href="/search" className="inline-flex h-11 items-center rounded-full border border-border px-5 text-sm font-medium">
          Search articles
        </Link>
      </div>
    </div>
  );
}
