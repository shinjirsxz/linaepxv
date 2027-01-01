import { MotionCard } from "../components/MotionCard";
import { DocPage } from "../components/DocPage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "../lib/i18n";
import { readme } from "../lib/i18n-readme";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/tentang")({
  head: () =>
    seo({
      title: "Apa Itu Five Fail? Tujuan, Divisi & Peran",
      description:
        "Tujuan utama Five Fail: kumpulan creator preset, creator anime, editor, dan kreator TikTok. Kenali divisi, peran, dan aturan marga.",
      path: "/tentang",
      jsonLd: graph(
        webPageLd("AboutPage", { name: "Apa Itu Five Fail? Tujuan, Divisi & Peran", description: "Tujuan utama Five Fail: kumpulan creator preset, creator anime, editor, dan kreator TikTok. Kenali divisi, peran, dan aturan marga.", path: "/tentang" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Tentang", path: "/tentang" }]),
      ),
    }),
  component: TentangPage,
});

function TentangPage() {
  const { t } = useI18n();
  const r = readme;

  return (
    <DocPage
      title={r.title}
      intro={r.intro}
      sections={[
        { title: r.visionTitle, body: <p>{r.vision}</p> },
        { title: r.benefitsTitle, body: <div className="ff-benefits">{r.benefits.map((b, i) => <MotionCard key={b.title} index={i} className="m-card"><h3>{b.title}</h3><p>{b.desc}</p></MotionCard>)}</div> },
        { title: r.purposeTitle, body: <ul>{r.purposes.map((p) => <li key={p}>{p}</li>)}</ul> },
        { title: r.rolesTitle, body: <ul>{r.roles.map((x) => <li key={x.title}><strong>{x.title}:</strong> {x.desc}</li>)}</ul> },
        { title: r.rulesTitle, body: <ul>{r.rules.map((x) => <li key={x}>{x}</li>)}</ul> },
      ]}
    >
      <div className="flex flex-wrap justify-center gap-3 pt-4">
        <Link to="/faq" className="btn-ghost">{r.faqTeaserLink}</Link>
        <Link to="/generations" className="btn-ghost">{r.viewGens}</Link>
        <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
      </div>
    </DocPage>
  );
}
