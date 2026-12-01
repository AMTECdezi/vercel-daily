import { Fragment } from "react";

const TOKEN = /(\[[^\]]+\]\([^)\s]+\)|\*\*[^*]+\*\*|`[^`]+`|\*[^*\s][^*]*\*)/g;
const LINK = /^\[([^\]]+)\]\(([^)\s]+)\)$/;

export function InlineMarkdown({ text }: { text: string }) {
  return text.split(TOKEN).map((part, index) => <Fragment key={index}>{renderPart(part)}</Fragment>);
}

function renderPart(part: string): React.ReactNode {
  const link = part.match(LINK);
  if (link) {
    const [, label = "", href = ""] = link;
    if (!/^https?:\/\//.test(href)) return label;
    return (
      <a href={href} className="underline decoration-1 underline-offset-2 hover:text-accent">
        <InlineMarkdown text={label} />
      </a>
    );
  }
  if (part.length > 4 && part.startsWith("**") && part.endsWith("**")) {
    return (
      <strong className="font-semibold">
        <InlineMarkdown text={part.slice(2, -2)} />
      </strong>
    );
  }
  if (part.length > 2 && part.startsWith("`") && part.endsWith("`")) {
    return <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-[0.85em]">{part.slice(1, -1)}</code>;
  }
  if (part.length > 2 && part.startsWith("*") && part.endsWith("*")) {
    return <em>{part.slice(1, -1)}</em>;
  }
  return part;
}
