import Image from "next/image";
import type { ContentBlock } from "@/lib/api/articles";
import { InlineMarkdown } from "./inline-markdown";

export function ContentBlocks({ blocks }: { blocks: ContentBlock[] }) {
  return (
    <div className="space-y-6 font-serif text-lg leading-relaxed sm:text-xl">
      {blocks.map((block, index) => (
        <Block key={index} block={block} />
      ))}
    </div>
  );
}

function Block({ block }: { block: ContentBlock }) {
  switch (block.type) {
    case "paragraph":
      return (
        <p>
          <InlineMarkdown text={block.text} />
        </p>
      );
    case "heading": {
      const Heading = block.level === 2 ? "h2" : "h3";
      return (
        <Heading className={`pt-4 font-sans font-semibold tracking-tight ${block.level === 2 ? "text-2xl" : "text-xl"}`}>
          <InlineMarkdown text={block.text} />
        </Heading>
      );
    }
    case "blockquote":
      return (
        <blockquote className="border-l-4 border-accent pl-5 italic">
          <InlineMarkdown text={block.text} />
        </blockquote>
      );
    case "unordered-list":
      return (
        <ul className="list-disc space-y-2 pl-6 marker:text-muted-foreground">
          {block.items.map((item) => (
            <li key={item}>
              <InlineMarkdown text={item} />
            </li>
          ))}
        </ul>
      );
    case "ordered-list":
      return (
        <ol className="list-decimal space-y-2 pl-6 marker:text-muted-foreground">
          {block.items.map((item) => (
            <li key={item}>
              <InlineMarkdown text={item} />
            </li>
          ))}
        </ol>
      );
    case "image":
      if (!block.src) return null;
      return (
        <figure>
          <div className="relative aspect-[16/9] overflow-hidden rounded-md bg-muted">
            <Image src={block.src} alt={block.alt} fill sizes="(min-width: 768px) 720px, 100vw" className="object-cover" />
          </div>
          {block.caption && (
            <figcaption className="mt-2 font-sans text-sm text-muted-foreground">{block.caption}</figcaption>
          )}
        </figure>
      );
    default: {
      const unhandled: never = block;
      return unhandled;
    }
  }
}
