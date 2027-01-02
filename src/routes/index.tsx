import { createFileRoute, Link } from "@tanstack/react-router";
import { WordReveal } from "../components/WordReveal";
import { MotionCard } from "../components/MotionCard";
import { readme } from "../lib/i18n-readme";
import { LazyOnVisible } from "../components/LazyOnVisible";

// Section di bawah fold dimuat saat hampir terlihat, bukan di bundle awal.
const loadTopLeaderboard = () =>
  import("../components/TopLeaderboard").then((m) => ({ default: m.TopLeaderboard }));
const loadHashtagSection = () =>
  import("../components/TikTokSections").then((m) => ({ default: m.HashtagSection }));
import { useI18n } from "../lib/i18n";
import { seo, webPageLd, graph, organizationLd, websiteLd } from "../lib/seo";
import { SITE_DESCRIPTION, GEN_MEMBER_COUNTS } from "../lib/site-config";

export const Route = createFileRoute("/")({
  head: () =>
    seo({
      title: "Five Fail",
      description:
        "Five Fail: an anime editor and creator clan on TikTok. Always open, join Gen 1 to Gen 4 through open selection.",
      path: "/",
      jsonLd: graph(organizationLd, websiteLd, webPageLd("WebPage", {
        name: "Five Fail Anime Editor & Creator Clan",
        description: SITE_DESCRIPTION,
        path: "/",
      })),
    }),
  component: Index,
});

const FEATURES = [
  {
    title: "Create",
    desc: "Where preset, AMV, L2D and anime content creators share their work and get seen.",
  },
  {
    title: "Collaborate",
    desc: "One clan, four generations. Meet editors and creators, support each other and push forward together.",
  },
  {
    title: "Grow",
    desc: "Level up together through open selection, the attendance leaderboard and an active clan hashtag.",
  },
] as const;

function Index() {
  const { t } = useI18n();

  return (
    <main className="home-mono mx-auto max-w-5xl px-4 pb-12">
      <section className="ff-hero">
        <div className="hero-copy">
          <WordReveal as="h1">Join Five Fail and create together, hassle-free</WordReveal>
          <p>{t.home.heroDesc}</p>
          <div className="ff-hero-actions">
            <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
          </div>
        </div>
      </section>

      <div className="ff-stats">
        <div>
          <strong>{GEN_MEMBER_COUNTS.reduce((n, g) => n + g.count, 0)}</strong>
          <span>{t.common.members}</span>
        </div>
        {GEN_MEMBER_COUNTS.map((g) => (
          <div key={g.gen}>
            <strong>{g.count}</strong>
            <span>{g.gen}</span>
          </div>
        ))}
      </div>

      <section className="ff-vision">
        <WordReveal>{readme.visionTitle}</WordReveal>
        <p>{readme.vision}</p>
      </section>

      <section>
        <WordReveal>{readme.benefitsTitle}</WordReveal>
        <div className="ff-benefits">
          {readme.benefits.map((b, i) => (
            <MotionCard key={b.title} index={i} className="m-card">
              <h3>{b.title}</h3>
              <p>{b.desc}</p>
            </MotionCard>
          ))}
        </div>
      </section>

      <section className="ff-why">
        <WordReveal>Why join Five Fail?</WordReveal>
        <dl>
          {FEATURES.map((f) => (
            <MotionCard key={f.title} hover={false}>
              <dt>{f.title}</dt>
              <dd>{f.desc}</dd>
            </MotionCard>
          ))}
        </dl>
      </section>

      {/* ── Top 3 leaderboard absen ──────────────────────────── */}
      <LazyOnVisible load={loadTopLeaderboard} minHeight={320} />

      {/* ── Alur seleksi (7 langkah, sama dengan halaman /join) ─ */}
      <section className="mt-10">
        <div className="section-head">
          <WordReveal>How to join</WordReveal>
          <p>{t.home.flowDesc}</p>
        </div>
        <ol className="step-list">
          {t.home.flowSteps.map((step, i) => (
            <li key={step.title}>
              <MotionCard index={i % 3} className="step-item">
              <span className="step-num">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
              </MotionCard>
            </li>
          ))}
        </ol>
        <div className="mt-6 flex justify-center">
          <Link to="/join" className="btn-primary">
            {t.common.joinNow}
          </Link>
        </div>
      </section>

      {/* ── CTA penutup ────────────────────────────────────────
          Hitam polos (tanpa foto latar) + teks putih. */}
      <section className="glass-card hero-dark reveal-skip mt-10 overflow-hidden p-5 text-center md:p-7">
        <div className="relative">
          <h2 className="font-display text-xl font-bold text-white md:text-3xl">
            Ready to join Five Fail?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/80 md:text-base">
            Pick a generation, meet the requirements and apply through open selection.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/join" className="btn-primary">
              {t.common.joinNow}
            </Link>
          </div>
        </div>
      </section>

      {/* Hashtags (live via TikTok public API) */}
      <LazyOnVisible load={loadHashtagSection} minHeight={280} />
    </main>
  );
}
