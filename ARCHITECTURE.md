# Architecture

This is a briefing on how Vercel Daily is built and why. Each section names the files, the Next.js 16 pattern used, and the reason for it.

## Map of the code

```text
app/
  layout.tsx                 root layout: header, footer, fonts, default metadata, Analytics, Speed Insights
  page.tsx                   homepage: breaking news, top story hero, featured grid
  articles/[slug]/page.tsx   article page: header, image, paywalled body, trending
  search/page.tsx            search page: form plus results driven by the URL
  actions.ts                 Server Actions: subscribe, unsubscribe
  not-found.tsx, error.tsx   404 and error boundaries
  opengraph-image.tsx        default Open Graph image, generated at build time
proxy.ts                     validates the subscription cookie on every page request
lib/api/
  client.ts                  base URL, bypass header, response envelope parsing, mock fallback
  articles.ts                zod schemas and cached article reads
  subscription.ts            subscription API calls (no Next.js imports, so proxy.ts can use it)
  mock.ts, mock-data.json    in-process implementation of the same API contract
lib/subscription.ts          isSubscribed(): the one place render code reads the cookie
components/                  server components, plus three small client components
```

Only three components run in the browser: `nav-link.tsx` (active link from `usePathname`), `submit-button.tsx` (pending state from `useFormStatus`) and `search-form.tsx` (debounce and URL updates). Everything else is a Server Component.

## Requirements and where they live

| Requirement | Where | Pattern and reason |
| --- | --- | --- |
| Header with logo and links to Home and Search | `components/site-header.tsx`, `components/nav-link.tsx` | Rendered once by the root layout. The active link is a tiny client component because it needs `usePathname`. |
| Footer with copyright and year | `components/site-footer.tsx` | The year comes from a `"use cache"` function with `cacheLife("days")`. Cache Components forbids `new Date()` during render, and the year is the same for every visitor, so it is cached rather than computed per request. |
| Shared root layout renders both | `app/layout.tsx` | Header and footer sit outside `{children}`, so they stay mounted across navigations. |
| Responsive, mobile friendly | Tailwind classes throughout | Mobile-first layouts; checked at 390px and 1280px with no horizontal overflow. |
| Default metadata, per-page metadata, Open Graph | `app/layout.tsx`, each `page.tsx`, `app/opengraph-image.tsx` | The root sets `metadataBase`, a title template and OG defaults. The homepage and search export `metadata`. Articles use `generateMetadata` with `type: "article"`, publish time, author, section, tags and the article image. |
| Cache Components enabled | `next.config.ts` | `cacheComponents: true`, with `partialPrefetching` and `reactCompiler`. |
| Hero with headline, description and image | `app/page.tsx` | The newest featured article is the top story. Its image is the LCP element, so it loads eagerly with `fetchPriority="high"`. |
| Breaking news banner | `components/breaking-news-banner.tsx` | Reads `/breaking-news` and links to the story. Cached with `cacheLife("minutes")`. |
| Featured grid of 6 or more | `app/page.tsx`, `components/article-card.tsx` | Six featured articles after the top story, each with image, headline, category, date and a link. |
| Article header, image, full body | `app/articles/[slug]/page.tsx`, `components/content-blocks.tsx` | The API returns the body as typed blocks (paragraph, heading, lists, image). One exhaustive `switch` renders them; adding a block type without handling it is a type error. |
| Trending, 3 to 4 articles | `components/trending-articles.tsx` | Reads `/articles/trending`, drops the current article, shows four. Cached for minutes and wrapped in its own `<Suspense>`. |
| Subscribe button that persists, header status, unsubscribe | `app/actions.ts`, `components/subscription-status.tsx` | Server Actions set or delete an httpOnly cookie. The header reads it inside `<Suspense>`. Details below. |
| Paywall for non-subscribers | `components/article-body.tsx` | Decided on the server; the full body never reaches a non-subscriber. Details below. |
| Search input and category select | `components/search-form.tsx` | A real `<form action="/search">` with `name="q"` and `name="category"`, so it also works without JavaScript. |
| Debounced search after 3 characters, Enter and button | `components/search-form.tsx` | Each keystroke clears the pending timer. At 3 or more characters a 300ms timer updates the URL. Clearing the input updates the URL at once, which drops stale results. Enter and the button submit immediately. |
| Recent articles by default, up to 5 results, empty and loading states | `app/search/page.tsx` | With no query and no category, the five newest articles show. A `<Suspense>` skeleton covers the first load. During later searches the results dim and a spinner shows while the transition is pending. |
| URL state and server-side filtering | `app/search/page.tsx`, `lib/api/articles.ts` | `?q=` and `?category=` are the only state. The page reads `searchParams` on the server and `searchArticles` filters there, so a refreshed or shared URL renders the same results. |

## What is cached and what is dynamic

With Cache Components nothing is cached unless a function says `"use cache"`. Every read in `lib/api/articles.ts` says it, with a lifetime from `cacheLife` and a tag from `cacheTag`:

| Function | Lifetime | Tags | Why |
| --- | --- | --- | --- |
| `getArticles`, `getFeaturedArticles`, `getArticle(slug)` | `hours` | `articles`, `article:<slug>` | Published articles change rarely. The tags let a future CMS webhook call `revalidateTag` for one story or all of them. |
| `getTrendingArticles`, `getBreakingNews` | `minutes` | `trending`, `breaking-news` | These change through the day, so they revalidate after a minute. |
| `getCopyrightYear` | `days` | none | Same value for everyone. |

`searchArticles` is deliberately not cached. Its inputs are free text, so every keystroke would add a cache entry. It filters the cached `getArticles` list instead, which costs nothing.

The build output shows the result:

```text
◐ /                    revalidate 1m   prerendered shell, breaking news and featured grid included
◐ /articles/[slug]     revalidate 1m   all 24 slugs prerendered by generateStaticParams
◐ /search              revalidate 1h   form shell and categories prerendered
```

Every page is a partial prerender (◐). Cached data is part of the static shell, which is served from the edge. Only the parts that depend on the visitor stream in at request time:

| Suspense boundary | Reads | Streams |
| --- | --- | --- |
| Header `SubscriptionStatus` (`site-header.tsx`) | `cookies()` | Subscribe or Subscribed/Unsubscribe |
| `ArticleBody` (`articles/[slug]/page.tsx`) | `cookies()` | Full body or paywall |
| `Article` and `Trending` (`articles/[slug]/page.tsx`) | `params` | Prerendered for known slugs; rendered on demand for new ones |
| `SearchForm` and `SearchResults` (`search/page.tsx`) | `useSearchParams`, `searchParams` | The form values and the result grid |

`params` is never awaited at the top of a page. The page passes the promise into a `<Suspense>` child that awaits it, so the layout and header stay in the shell for any slug. Cookie reads follow the same rule. Reading a cookie outside a boundary is a build error under Cache Components, because it would make the whole route dynamic.

## How the subscription works

The subscription is anonymous and lasts for the browser session. Its state is a single cookie, `vd_subscription`, holding a token from the API.

```mermaid
sequenceDiagram
  participant B as Browser
  participant P as proxy.ts
  participant A as Server Action
  participant R as Render
  participant API as News API
  B->>P: POST /articles/x (Subscribe form)
  P->>A: no cookie yet, pass through
  A->>API: POST /subscription/create, then POST /subscription
  API-->>A: x-subscription-token
  A->>A: cookies().set(vd_subscription, token)
  A->>R: same request re-renders the page
  R->>R: isSubscribed() reads the new cookie
  R-->>B: header shows Subscribed, body shows in full
  B->>P: any later request with the cookie
  P->>API: GET /subscription (x-subscription-token)
  API-->>P: isSubscribed
  P-->>B: invalid token: cookie deleted before render
```

The pieces and why each sits where it does:

1. **Server Actions write the cookie** (`app/actions.ts`). `subscribe` creates and activates a token with the API, then sets an httpOnly, `SameSite=Lax` cookie with no expiry, so it lasts for the browser session. `unsubscribe` cancels the token and deletes the cookie. The buttons are plain `<form action={subscribe}>` elements, so they work before JavaScript loads. When an action sets or deletes a cookie, Next.js re-renders the current page in the same response, so the header and paywall update without a reload or a client-side refresh call.
2. **proxy.ts validates the cookie** on every page request. If the visitor sends a token, the proxy asks the API whether it is still active. A forged, expired or cancelled token is deleted before the page renders and in the response. Render code can then treat "cookie present" as "subscribed", and a hand-edited cookie gets nothing. If the API is down the proxy lets the request through rather than taking the site down with it; that is a choice in favour of availability for a free, anonymous subscription.
3. **Render reads the cookie, not a header from the proxy** (`lib/subscription.ts`). It would be tempting to have the proxy compute "subscribed" and pass it in a request header. That breaks after a Server Action: the action request went through the proxy before the cookie changed, so a header would still say "not subscribed" during the re-render. `cookies()` reflects the action's write. This also matches the Next.js guidance: the proxy does a fast, early check and the code next to the data makes the final decision.

## How the paywall keeps the article body on the server

`ArticleBody` (`components/article-body.tsx`) is an async Server Component inside its own `<Suspense>`. It receives the article's content blocks as a prop from another Server Component. Props passed between Server Components are not serialized to the browser. Only the output of rendering is.

For a non-subscriber it renders the first paragraph, a fade, and a subscribe call to action. The other blocks are never rendered, so they are in neither the HTML nor the RSC payload. You can check this with:

```sh
curl -s https://<deployment>/articles/coding-agents-are-reshaping-how-teams-review-pull-requests | grep -c "A survey of eleven engineering leads"
# 0 without the cookie; the same command with a valid subscription cookie returns 1
```

The rest of the article page (headline, image, byline, trending) is the same for everyone, so it is in the prerendered shell. Only the body is per visitor.

## How search state lives in the URL

The URL is the only source of truth: `/search?q=agent&category=AI`.

- **Server side** (`app/search/page.tsx`): `SearchResults` awaits `searchParams` inside `<Suspense>`, then calls `searchArticles({ query, category })`. Filtering by category and by text in the title or excerpt happens on the server, and at most five results come back. A refresh or a shared link renders the same results, because nothing depends on client memory.
- **Client side** (`components/search-form.tsx`): the inputs are uncontrolled and start from the URL. Typing updates the URL with `router.replace` inside `startTransition`, so it adds no history entries and keeps the old results on screen, dimmed, until the new ones arrive. When the URL changes from outside, for example with the back button, an effect copies it back into the inputs, skipping the text box while the user is typing in it.
- `useSearchParams` needs a `<Suspense>` boundary under Cache Components, which is why the form and results share one with a skeleton fallback.

## The API layer

All API access goes through `lib/api/`:

- `client.ts` builds the request (base URL from `VERCEL_DAILY_API_URL`, `x-vercel-protection-bypass` from `VERCEL_DAILY_API_BYPASS_TOKEN`) and unwraps the `{ success, data }` envelope.
- `articles.ts` and `subscription.ts` parse every response with zod at that boundary. Types such as `Article` and `ContentBlock` are inferred from the schemas, so the code after the parse can trust them. A change in the API's shape fails loudly in one place instead of rendering `undefined`.
- `mock.ts` implements the same contract in-process and returns real `Response` objects, so the parsing path is identical. It runs in-process, not as a route handler, because the build prerenders pages and there is no running server for the build to call.

The contract is `GET /articles` (with `?featured=true`), `GET /articles/{slug}`, `GET /articles/trending`, `GET /breaking-news`, and `/subscription` (`POST /subscription/create`, then `POST`, `GET` and `DELETE` with an `x-subscription-token` header). Switching to the real API means setting the two environment variables.

## Other decisions

- **Images**: `next/image` everywhere, with `sizes` matched to the grid so phones do not download desktop widths. Remote hosts are allowed in `next.config.ts`.
- **Fonts**: `next/font/google` self-hosts Geist for the interface and Newsreader for headlines and body text, with no layout shift from late font swaps.
- **Security headers**: static headers (`X-Content-Type-Options`, `X-Frame-Options`, `Referrer-Policy`, `Permissions-Policy`) are in `next.config.ts` `headers()`, because they need no request logic. The proxy is kept for the subscription check.
- **Analytics**: `@vercel/analytics` and `@vercel/speed-insights` in the root layout.

## Known limits

- An unknown article slug shows the not-found page and returned 404 on Vercel. The lookup happens inside a `<Suspense>` boundary, so if the shell has already started streaming the status can be 200 with a `noindex` tag instead; `next start` locally showed both.
- The mock subscription is stateless: it accepts any token it issued. Unsubscribing still works because the cookie is deleted.
- The API contract was built from the endpoint list and response shapes above, before the official API docs were available.
