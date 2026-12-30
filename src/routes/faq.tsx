import { DocPage } from "../components/DocPage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "../lib/i18n";
import { readme } from "../lib/i18n-readme";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    seo({
      title: "FAQ: Pertanyaan yang Sering Ditanyakan",
      description:
        "Jawaban atas pertanyaan yang paling sering ditanyakan tentang Five Fail: generasi, seleksi, syarat, dan change name (CN).",
      path: "/faq",
      jsonLd: graph(
        webPageLd("WebPage", { name: "FAQ: Pertanyaan yang Sering Ditanyakan", description: "Jawaban atas pertanyaan yang paling sering ditanyakan tentang Five Fail: generasi, seleksi, syarat, dan change name (CN).", path: "/faq" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "FAQ", path: "/faq" }]),
      ),
    }),
  component: FaqPage,
});

function FaqPage() {
  const { t } = useI18n();
  const r = readme;

  return (
    <DocPage title={r.faqTitle} intro={r.faqTeaserDesc} sections={r.faqs.map((f) => ({ title: f.q, body: <p>{f.a}</p> }))}>
      <div className="flex flex-wrap justify-center gap-3 pt-4">
        <Link to="/panduan" className="btn-ghost">{t.nav.guide}</Link>
        <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
      </div>
    </DocPage>
  );
}
