import { DocPage } from "../components/DocPage";
import { RichText } from "../components/RichText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "../lib/i18n";
import { readme } from "../lib/i18n-readme";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/faq")({
  head: () =>
    seo({
      title: "FAQ: Frequently Asked Questions",
      description:
        "Answers to common questions about Five Fail: generations, selection, requirements and change name (CN).",
      path: "/faq",
      jsonLd: graph(
        webPageLd("WebPage", { name: "FAQ: Frequently Asked Questions", description: "Answers to common questions about Five Fail: generations, selection, requirements and change name (CN).", path: "/faq" }),
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "FAQ", path: "/faq" }]),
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
        <h2>Still confused?</h2>
        <p>Just join the selection group and an admin will guide you.</p>
        <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
      </div>
    </DocPage>
  );
}
