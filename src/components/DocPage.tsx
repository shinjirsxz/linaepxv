import type { ReactNode } from "react";

export type DocSection = { title: string; body: ReactNode };

/** Tata letak dokumen: judul, kutipan pembuka, tanggal, lalu bagian bernomor. */
export function DocPage({ title, intro, sections, children }: {
  title: string;
  intro: string;
  sections: DocSection[];
  children?: ReactNode;
}) {
  return (
    <main className="px-4 pb-12 pt-5">
      <article className="ff-doc">
        <h1>{title}</h1>
        <blockquote className="ff-doc-intro">{intro}</blockquote>
        <p className="ff-doc-date">Terakhir diperbarui: 1 Januari 2027</p>
        {sections.map((s, i) => (
          <section key={s.title}>
            <h2>{i + 1}. {s.title}</h2>
            {s.body}
          </section>
        ))}
        {children}
      </article>
    </main>
  );
}
