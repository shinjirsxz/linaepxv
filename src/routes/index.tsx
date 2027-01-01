import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck } from "lucide-react";
import { WordReveal } from "../components/WordReveal";
import { MotionCard } from "../components/MotionCard";
import { GEN_IMAGES } from "../lib/site-images";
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
        "Five Fail: marga editor & kreator anime di TikTok. Selalu open member, gabung Gen 1, Gen 2, atau Gen 3 lewat seleksi terbuka.",
      path: "/",
      jsonLd: graph(organizationLd, websiteLd, webPageLd("WebPage", {
        name: "Five Fail Marga Editor & Kreator Anime",
        description: SITE_DESCRIPTION,
        path: "/",
      })),
    }),
  component: Index,
});

const FEATURES = [
  {
    title: "Berkarya",
    desc: "Tempat creator preset, AMV, L2D, dan konten anime menyalurkan karya dan dilihat banyak orang.",
  },
  {
    title: "Berkolaborasi",
    desc: "Satu marga, tiga generasi. Kenal sesama editor & kreator, saling dukung, dan ngegas bareng.",
  },
  {
    title: "Bertumbuh",
    desc: "Naik bareng lewat seleksi terbuka, leaderboard absen, dan hashtag marga yang terus bergerak.",
  },
] as const;

function Index() {
  const { t } = useI18n();

  return (
    <main className="home-mono mx-auto max-w-5xl px-4 pb-12">
      <section className="ff-hero">
        <div className="hero-art">
          {GEN_IMAGES.map((src, i) => (
            <img key={src} src={src} alt={`Maskot Five Fail Gen ${i + 1}`} width={900} height={900} decoding="async" />
          ))}
        </div>
        <div className="hero-copy">
          <WordReveal as="h1">Gabung Five Fail, berkarya bareng tanpa ribet</WordReveal>
          <p>{t.home.heroDesc}</p>
          <div className="ff-hero-actions">
            <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
            <Link to="/panduan" className="btn-ghost">Baca panduan</Link>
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
        <WordReveal>Kenapa gabung Five Fail?</WordReveal>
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
          <WordReveal>Cara bergabung</WordReveal>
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
        <p className="mt-5 flex items-center justify-center gap-2 text-center text-sm text-muted-foreground">
          <ShieldCheck size={16} aria-hidden /> Gen 2 bisa masuk langsung tanpa seleksi ketat.
        </p>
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
            Siap gabung Five Fail?
          </h2>
          <p className="mx-auto mt-3 max-w-md text-sm text-white/80 md:text-base">
            Pilih generasi, penuhi syaratnya, lalu daftar lewat jalur seleksi terbuka.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <Link to="/join" className="btn-primary">
              {t.common.joinNow}
            </Link>
            <Link to="/panduan" className="btn-ghost">
              Baca panduan
            </Link>
          </div>
        </div>
      </section>

      {/* Hashtags (live via TikTok public API) */}
      <LazyOnVisible load={loadHashtagSection} minHeight={280} />
    </main>
  );
}
