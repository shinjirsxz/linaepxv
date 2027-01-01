import { DocPage } from "../components/DocPage";
import { RichText } from "../components/RichText";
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
        { title: r.visionTitle, body: <RichText blocks={[r.vision]} /> },
        { title: r.benefitsTitle, body: <RichText blocks={[{ ul: r.benefits.map((b) => `*${b.title}:* ${b.desc}`) }]} /> },
        { title: r.purposeTitle, body: <RichText blocks={[{ ul: r.purposes }]} /> },
        {
          title: r.rolesTitle,
          body: r.roles.map((role) => (
            <div key={role.title} className="ff-qa">
              <h3>{role.title}</h3>
              <RichText blocks={[role.desc]} />
            </div>
          )),
        },
        { title: r.rulesTitle, body: <RichText blocks={[{ ol: r.rules }]} /> },
      ]}
    >
      <div className="ff-doc-cta">
        <h2>Tertarik gabung?</h2>
        <p>Langsung aja join grup seleksi, admin bakal bantu arahin kamu.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/faq" className="btn-ghost">{r.faqTeaserLink}</Link>
          <Link to="/generations" className="btn-ghost">{r.viewGens}</Link>
          <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
        </div>
      </div>
    </DocPage>
  );
}
