import type { ReactNode } from "react";
import { WordReveal } from "./WordReveal";

export type DocSection = { title: string; body: ReactNode };

/** Tata letak dokumen: judul, tanggal, daftar isi, lalu bagian bernomor. */
export function DocPage({ title, intro, sections, children }: {
  title: string;
  intro: string;
  sections: DocSection[];
  children?: ReactNode;
}) {
  return (
    <main className="px-4 pb-12 pt-5">
      <article className="ff-doc">
        <WordReveal as="h1">{title}</WordReveal>
        <p className="ff-doc-date">Terakhir diperbarui 1 Januari 2027</p>
        <details className="ff-doc-toc">
          <summary>Daftar isi</summary>
          <ol>
            {sections.map((s, i) => (
              <li key={s.title}>
                <a href={`#bagian-${i + 1}`}>{i + 1}. {s.title}</a>
              </li>
            ))}
          </ol>
        </details>
        <p className="ff-doc-intro">{intro}</p>
        {sections.map((s, i) => (
          <section key={s.title} id={`bagian-${i + 1}`}>
            <h2>
              <span>{i + 1}</span>
              <WordReveal as="strong">{s.title}</WordReveal>
            </h2>
            {s.body}
          </section>
        ))}
        {children}
      </article>
    </main>
  );
}
