# Vercel Daily

A news site built with Next.js 16 for the Next.js Foundations certification. It has a homepage with breaking news and featured stories, article pages with a cookie-based subscription paywall, and a search page whose state lives in the URL.

[ARCHITECTURE.md](./ARCHITECTURE.md) maps each requirement to the code and explains the rendering, caching and subscription decisions.

## Run it

```sh
pnpm install
pnpm dev          # http://localhost:3000
pnpm typecheck
pnpm lint
pnpm build && pnpm start
```

## Data

The app reads from the Vercel Daily news API through `lib/api/`. Without `VERCEL_DAILY_API_URL` it uses an in-process mock that serves 24 fixture articles in the same response shapes, so the app runs with no setup. To use the real API, set the variables in `.env.example` (locally in `.env.local`, on Vercel in the project's environment variables).

## Stack

Next.js 16.4 (App Router, Cache Components, Partial Prefetching, React Compiler), React 19, TypeScript, Tailwind CSS 4, zod, Vercel Analytics and Speed Insights.
