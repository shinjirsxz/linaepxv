import { createFileRoute, Link } from "@tanstack/react-router";
import { Palette, Users, TrendingUp, ShieldCheck } from "lucide-react";
import type { CSSProperties } from "react";
import { HashtagSection } from "../components/TikTokSections";
import { MemberDirectory } from "../components/MemberDirectory";
import { TopLeaderboard } from "../components/TopLeaderboard";
import { WordReveal } from "../components/WordReveal";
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
    icon: Palette,
    title: "Berkarya",
    desc: "Tempat creator preset, AMV, L2D, dan konten anime menyalurkan karya dan dilihat banyak orang.",
  },
  {
    icon: Users,
    title: "Berkolaborasi",
    desc: "Satu marga, tiga generasi. Kenal sesama editor & kreator, saling dukung, dan ngegas bareng.",
  },
  {
    icon: TrendingUp,
    title: "Bertumbuh",
    desc: "Naik bareng lewat seleksi terbuka, leaderboard absen, dan hashtag marga yang terus bergerak.",
  },
] as const;

function Index() {
  const { t } = useI18n();

  return (
    <main className="home-mono mx-auto max-w-6xl px-4 pb-24">
      <section className="ff-hero">
        <span className="about-badge">Marga editor & kreator anime</span>
        <h1>Gabung Five Fail, berkarya bareng tanpa ribet</h1>
        <p>{t.home.heroDesc}</p>
        <div className="ff-hero-actions">
          <Link to="/join" className="btn-primary">{t.common.joinNow}</Link>
          <Link to="/panduan" className="btn-ghost">Baca panduan</Link>
        </div>
      </section>

      {/* ── Tentang komunitas: banner 1600x727, hitam ──
          Hitam polos #000 tanpa pola/gradien (lihat .about-banner di styles.css).
          Isi teks TIDAK diubah, hanya wadahnya yang jadi banner. */}
      <section className="about-banner mt-6">
        <div className="about-banner-inner">
          <div className="section-head ff-enter" style={{ "--d": "0ms" } as CSSProperties}>
            <span className="about-badge">Tentang komunitas</span>
            <WordReveal as="h2" shine>Kenapa gabung Five Fail?</WordReveal>
            <p>{t.home.heroDesc}</p>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            {FEATURES.map((f, i) => (
              <article
                key={f.title}
                className="about-card ff-enter"
                style={{ "--d": `${100 + i * 90}ms` } as CSSProperties}
              >
                <span className="about-icon" aria-hidden>
                  <f.icon size={22} />
                </span>
                <h3>{f.title}</h3>
                <p>{f.desc}</p>
              </article>
            ))}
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

      {/* ── Top 3 leaderboard absen ──────────────────────────── */}
      <TopLeaderboard />

      {/* ── Anggota FIVEFAIL (direktori member + search) ──────── */}
      <MemberDirectory />

      {/* ── Alur seleksi (7 langkah, sama dengan halaman /join) ─ */}
      <section className="mt-20">
        <div className="section-head">
          <span className="section-kicker">{t.home.flowTitle}</span>
          <WordReveal as="h2" shine>Cara bergabung</WordReveal>
          <p>{t.home.flowDesc}</p>
        </div>
        <ol className="step-list">
          {t.home.flowSteps.map((step, i) => (
            <li key={step.title} className="step-item" data-reveal-auto>
              <span className="step-num">{i + 1}</span>
              <div>
                <h3>{step.title}</h3>
                <p>{step.desc}</p>
              </div>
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

      <section className="ff-faq mx-auto mt-20 grid max-w-3xl gap-3">
        <h2 className="text-center text-2xl font-bold">{t.readme.faqTitle}</h2>
        {t.readme.faqs.map((f) => (
          <details key={f.q}>
            <summary>{f.q}</summary>
            <p>{f.a}</p>
          </details>
        ))}
      </section>

      {/* ── CTA penutup ────────────────────────────────────────
          Hitam polos (tanpa foto latar) + teks putih. */}
      <section className="glass-card hero-dark reveal-skip mt-20 overflow-hidden p-8 text-center md:p-12">
        <div className="relative">
          <WordReveal as="h2" className="font-display text-3xl font-bold text-white md:text-5xl">
            Siap gabung Five Fail?
          </WordReveal>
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
      <HashtagSection />
    </main>
  );
}
