import { DocPage } from "../components/DocPage";
import { RichText } from "../components/RichText";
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
    <DocPage
      title={r.faqTitle}
      intro={r.faqIntro}
      sections={r.faqSections.map((section) => ({
        title: section.title,
        body: section.items.map((item) => (
          <div key={item.q} className="ff-qa">
            <h3>{item.q}</h3>
            <RichText blocks={item.a} />
          </div>
        )),
      }))}
    >
      <div className="ff-doc-cta">
        <h2>Masih bingung?</h2>
        <p>Langsung aja join grup seleksi, admin bakal bantu arahin kamu.</p>
        <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
      </div>
    </DocPage>
  );
}
