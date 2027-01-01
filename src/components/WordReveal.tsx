import type { ElementType } from "react";

/** Judul biasa tanpa animasi per kata: ringan dan teks selalu terlihat. */
type Props = { as?: ElementType; className?: string; children: string };

export function WordReveal({ as: Tag = "h2", className, children }: Props) {
  return <Tag className={className}>{children}</Tag>;
}
