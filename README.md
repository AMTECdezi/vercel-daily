# Vercel Daily News

A news site built with Next.js 16 for the Next.js Foundations certification. It has a homepage with breaking news and featured stories, article pages with a cookie-based subscription paywall, and a search page whose state lives in the URL. All content comes from the Vercel Daily News API.

[ARCHITECTURE.md](./ARCHITECTURE.md) maps each requirement to the code and explains the rendering, caching and subscription decisions.

## Run it

```sh
pnpm install
vercel env pull .env.local   # or copy .env.example to .env.local and fill it in
pnpm dev                     # http://localhost:3000
pnpm typecheck
pnpm lint
pnpm build && pnpm start
```

## Environment

| Variable | Purpose |
| --- | --- |
| `VERCEL_DAILY_API_URL` | Base URL of the Vercel Daily News API |
| `VERCEL_DAILY_API_BYPASS_TOKEN` | Deployment Protection bypass token, sent as `x-vercel-protection-bypass` |

Both are set in the Vercel project for Development, Preview and Production. The build needs them because pages are prerendered from API data.

## Stack

Next.js 16.4 (App Router, Cache Components, Partial Prefetching, React Compiler), React 19, TypeScript, Tailwind CSS 4, zod, Vercel Analytics and Speed Insights.
