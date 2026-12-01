import Image from "next/image";
import type { ContentBlock } from "@/lib/api/articles";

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
      return <p>{block.text}</p>;
    case "heading":
      return <h2 className="pt-4 font-sans text-2xl font-semibold tracking-tight">{block.text}</h2>;
    case "unordered-list":
      return (
        <ul className="list-disc space-y-2 pl-6 marker:text-muted-foreground">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      );
    case "ordered-list":
      return (
        <ol className="list-decimal space-y-2 pl-6 marker:text-muted-foreground">
          {block.items.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ol>
      );
    case "image":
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
