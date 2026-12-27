import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleHelp } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { WordReveal } from "../components/WordReveal";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    seo({
      title: "FAQ — Pertanyaan yang Sering Ditanyakan",
      description:
        "Jawaban atas pertanyaan yang paling sering ditanyakan tentang Five Fail: generasi, seleksi, syarat, dan change name (CN).",
      path: "/faq",
      jsonLd: graph(
        webPageLd("WebPage", { name: "FAQ — Pertanyaan yang Sering Ditanyakan", description: "Jawaban atas pertanyaan yang paling sering ditanyakan tentang Five Fail: generasi, seleksi, syarat, dan change name (CN).", path: "/faq" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "FAQ", path: "/faq" }]),
      ),
    }),
  component: FaqPage,
});

function FaqPage() {
  const { t } = useI18n();
  const r = t.readme;

  return (
    <main className="relative min-h-[calc(100vh-64px)] overflow-hidden px-4 pb-20">
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="mx-auto max-w-3xl pt-4 text-center">
        <span className="chip mt-5">
          <CircleHelp className="h-3.5 w-3.5" />
          {r.faqTitle}
        </span>
        <WordReveal as="h1" shine className="font-display mt-5 text-4xl font-bold tracking-tight md:text-5xl">
          {r.faqTitle}
        </WordReveal>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground">{r.faqTeaserDesc}</p>
      </section>

      {/* ── FAQ ────────────────────────────────────────────────── */}
      <section className="mx-auto mt-14 max-w-3xl">
        <div className="mb-4 flex items-end justify-between">
          <h2 className="font-display text-2xl font-bold">{r.faqTitle}</h2>
          <span className="font-mono text-xs text-muted-foreground">
            {r.faqs.length} {r.faqCount}
          </span>
        </div>
        <div className="glass-card p-2 md:p-4">
          {r.faqs.map((f) => (
            <details key={f.q} className="group border-b border-border px-3 py-3 last:border-b-0">
              <summary className="cursor-pointer list-none font-medium">{f.q}</summary>
              <p className="mt-2 text-sm text-muted-foreground">{f.a}</p>
            </details>
          ))}
        </div>
      </section>

      {/* ── Bottom CTA ─────────────────────────────────────────── */}
      <section className="glass-card mx-auto mt-14 max-w-3xl p-6 text-center md:p-8">
        <h3 className="font-display text-xl font-bold">{r.ctaTitle}</h3>
        <p className="mt-1 text-sm text-muted-foreground">{r.ctaDesc}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link to="/tentang" className="btn-ghost inline-flex items-center gap-2">
            {t.nav.readme}
          </Link>
          <Link to="/join" className="btn-primary inline-flex items-center gap-2">
            {t.common.joinNow}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </main>
  );
}
