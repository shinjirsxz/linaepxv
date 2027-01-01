import { Fragment } from "react";

/** Satu blok teks: paragraf, daftar bulat (ul), atau daftar nomor (ol). */
export type Block = string | { ul: readonly string[] } | { ol: readonly string[] };

/** *teks* jadi tebal, sama seperti di WhatsApp. */
function bold(text: string) {
  return text.split(/\*([^*]+)\*/g).map((part, i) =>
    i % 2 ? <strong key={i}>{part}</strong> : <Fragment key={i}>{part}</Fragment>,
  );
}

export function RichText({ blocks }: { blocks: readonly Block[] }) {
  return blocks.map((block, i) => {
    // "\n" di dalam string = ganti baris
    if (typeof block === "string") return <p key={i} className="whitespace-pre-line">{bold(block)}</p>;
    const List = "ul" in block ? "ul" : "ol";
    const items = "ul" in block ? block.ul : block.ol;
    return (
      <List key={i}>
        {items.map((item) => (
          <li key={item}>{bold(item)}</li>
        ))}
      </List>
    );
  });
}
