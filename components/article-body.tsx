import { subscribe } from "@/app/actions";
import type { ContentBlock } from "@/lib/api/articles";
import { getPublication } from "@/lib/api/publication";
import { isSubscribed } from "@/lib/subscription";
import { ContentBlocks } from "./content-blocks";
import { SubmitButton } from "./submit-button";

export async function ArticleBody({ content }: { content: ContentBlock[] }) {
  if (await isSubscribed()) return <ContentBlocks blocks={content} />;

  const { publicationName } = await getPublication();
  const teaser = content.find((block) => block.type === "paragraph");
  return (
    <div>
      {teaser && (
        <div className="relative max-h-48 overflow-hidden">
          <ContentBlocks blocks={[teaser]} />
          <div aria-hidden className="absolute inset-x-0 bottom-0 h-24 bg-gradient-to-b from-transparent to-background" />
        </div>
      )}
      <section aria-labelledby="paywall-heading" className="mt-6 rounded-xl border border-border bg-muted p-6 text-center sm:p-10">
        <p className="text-xs font-semibold tracking-widest text-accent uppercase">Subscribers only</p>
        <h2 id="paywall-heading" className="mt-2 font-serif text-2xl font-semibold sm:text-3xl">
          Subscribe to keep reading
        </h2>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          Get full access to every {publicationName} story. It is free, needs no account, and lasts for this browser session.
        </p>
        <form action={subscribe} className="mt-6">
          <SubmitButton size="lg" pendingLabel="Subscribing…">
            Subscribe to read
          </SubmitButton>
        </form>
      </section>
    </div>
  );
}

export function ArticleBodySkeleton() {
  return (
    <div className="animate-pulse space-y-4" aria-hidden>
      {Array.from({ length: 6 }, (_, index) => (
        <div key={index} className="h-5 rounded bg-muted" style={{ width: `${90 - (index % 3) * 12}%` }} />
      ))}
    </div>
  );
}
