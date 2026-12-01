import Link from "next/link";
import { Suspense } from "react";
import { NavLink } from "./nav-link";
import { SubscriptionStatus } from "./subscription-status";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-20 border-b border-border bg-background/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center gap-3 px-4 sm:gap-6 sm:px-6">
        <Link href="/" className="font-serif text-xl font-semibold tracking-tight whitespace-nowrap sm:text-2xl">
          Vercel Daily
        </Link>
        <nav aria-label="Main" className="flex items-center gap-1 text-sm">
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
