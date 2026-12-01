import Link from "next/link";
import { Suspense } from "react";
import { getPublication } from "@/lib/api/publication";
import { NavLink } from "./nav-link";
import { SubscriptionStatus } from "./subscription-status";

export async function SiteHeader() {
  const { publicationName } = await getPublication();

  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 gap-y-1 px-4 py-3 sm:px-6">
        <Link href="/" className="font-serif text-xl font-semibold tracking-tight whitespace-nowrap sm:text-2xl">
          {publicationName}
        </Link>
        <nav aria-label="Main" className="order-last -ml-3 flex w-full items-center gap-1 text-sm sm:order-none sm:ml-0 sm:w-auto">
          <NavLink href="/">Home</NavLink>
          <NavLink href="/search">Search</NavLink>
        </nav>
        <div className="ml-auto">
          <Suspense fallback={<div className="h-9 w-24 animate-pulse rounded-full bg-muted" />}>
            <SubscriptionStatus />
          </Suspense>
        </div>
      </div>
    </header>
  );
}
