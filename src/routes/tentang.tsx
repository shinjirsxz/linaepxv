import { DocPage } from "../components/DocPage";
import { RichText } from "../components/RichText";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useI18n } from "../lib/i18n";
import { readme } from "../lib/i18n-readme";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/tentang")({
  head: () =>
    seo({
      title: "What Is Five Fail? Goals, Divisions & Roles",
      description:
        "Five Fail's goal: a home for preset creators, anime creators, editors and TikTok creators. Learn the divisions, roles and rules.",
      path: "/tentang",
      jsonLd: graph(
        webPageLd("AboutPage", { name: "What Is Five Fail? Goals, Divisions & Roles", description: "Five Fail's goal: a home for preset creators, anime creators, editors and TikTok creators. Learn the divisions, roles and rules.", path: "/tentang" }),
        breadcrumbLd([{ name: "Home", path: "/" }, { name: "About", path: "/tentang" }]),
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
        <h2>Want to join?</h2>
        <p>Just join the selection group and an admin will guide you.</p>
        <div className="flex flex-wrap justify-center gap-3">
          <Link to="/faq" className="btn-ghost">{r.faqTeaserLink}</Link>
          <Link to="/generations" className="btn-ghost">{r.viewGens}</Link>
          <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
        </div>
      </div>
    </DocPage>
  );
}
