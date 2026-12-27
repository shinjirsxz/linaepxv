import { useRef } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  BookOpen,
  Gift,
  Megaphone,
  ShieldCheck,
  Sparkles,
  Palette,
  Film,
  GraduationCap,
  Hash,
  Users,
  DoorOpen,
  ScrollText,
  ArrowRight,
} from "lucide-react";
import { useI18n } from "../lib/i18n";
import { WordReveal } from "../components/WordReveal";
import { useTentangMotion } from "../components/TentangMotion";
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

const purposeIcons = [BookOpen, Gift, Megaphone, ShieldCheck];
const roleIcons = [Palette, Film, GraduationCap, Hash, Users, DoorOpen];

function TentangPage() {
  const { t } = useI18n();
  const r = t.readme;
  const mainRef = useRef<HTMLElement>(null);
  useTentangMotion(mainRef, [r]);

  return (
    <main ref={mainRef} className="rm-page relative min-h-[calc(100vh-64px)] overflow-hidden px-4 pb-20">
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="mx-auto max-w-3xl pt-4 text-center">

        <span className="chip mt-5" data-rm="fade">
          <ScrollText className="h-3.5 w-3.5" />
          {r.badge}
        </span>
        <WordReveal as="h1" shine className="font-display mt-5 text-4xl font-bold tracking-tight md:text-5xl">
          {r.title}
        </WordReveal>
        <p className="mx-auto mt-4 max-w-xl text-muted-foreground" data-rm="fade">{r.intro}</p>
      </section>

      {/* ── Purpose ────────────────────────────────────────────── */}
      <section className="mx-auto mt-14 max-w-3xl">
        <WordReveal as="h2" shine className="mb-5 text-2xl font-bold">{r.purposeTitle}</WordReveal>
        <div className="grid gap-4 sm:grid-cols-2" data-rm-group>
          {r.purposes.map((p, i) => {
            const Icon = purposeIcons[i] ?? Sparkles;
            return (
              <div key={p} className="glass-card glass-card-hover flex items-start gap-3 p-5">
                <span className="rm-icon grid h-9 w-9 shrink-0 place-items-center rounded-xl border-2 border-foreground bg-secondary/50 text-foreground" data-rm="pop">
                  <Icon className="h-4 w-4" />
                </span>
                <p className="pt-1.5 text-sm text-muted-foreground">{p}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* ── Roles ──────────────────────────────────────────────── */}
      <section className="mx-auto mt-14 max-w-3xl">
        <WordReveal as="h2" shine className="mb-5 text-2xl font-bold">{r.rolesTitle}</WordReveal>
        <div className="grid gap-4 md:grid-cols-2" data-rm-group>
          {r.roles.map((role, i) => {
            const Icon = roleIcons[i] ?? Sparkles;
            return (
              <article key={role.title} className="glass-card glass-card-hover p-5">
                <div className="flex items-center gap-2.5">
                  <span className="rm-icon grid h-8 w-8 shrink-0 place-items-center rounded-lg border-2 border-foreground bg-secondary/50 text-foreground" data-rm="pop">
                    <Icon className="h-4 w-4" />
                  </span>
                  <h3 className="font-bold">{role.title}</h3>
                </div>
                <p className="mt-3 text-sm text-muted-foreground">{role.desc}</p>
              </article>
            );
          })}
        </div>
      </section>

      {/* ── Rules ──────────────────────────────────────────────── */}
      <section className="glass-card mx-auto mt-14 max-w-3xl p-6 md:p-8" data-rm="rise">
        <WordReveal as="h2" shine className="text-xl font-bold">{r.rulesTitle}</WordReveal>
        <ol className="mt-5 space-y-0">
          {r.rules.map((rule, i) => (
            <li key={rule} className="flex items-start gap-3">
              <div className="flex flex-col items-center">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border-2 border-foreground bg-secondary/50 font-mono text-xs font-extrabold text-foreground" data-rm="pop">
                  {i + 1}
                </span>
                {i < r.rules.length - 1 && (
                  <span className="rm-line mt-1 mb-1 w-0.5 flex-1 bg-foreground/20" style={{ minHeight: 20 }} data-rm="line" />
                )}
              </div>
              <span className="pt-1 pb-4 text-sm text-muted-foreground">{rule}</span>
            </li>
          ))}
        </ol>
      </section>

      {/* ── FAQ (halaman sendiri: /faq) ─────────────────────────── */}
      <section className="glass-card mx-auto mt-14 max-w-3xl p-6 md:p-8" data-rm="rise">
        <WordReveal as="h2" shine className="text-xl font-bold">{r.faqTeaserTitle}</WordReveal>
        <p className="mt-2 text-sm text-muted-foreground">{r.faqTeaserDesc}</p>
        <div className="mt-5">
          <Link to="/faq" className="btn-primary inline-flex items-center gap-2">
            {r.faqTeaserLink}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* ── Bottom CTA ─────────────────────────────────────────── */}
      <section className="glass-card mx-auto mt-14 max-w-3xl p-6 text-center md:p-8" data-rm="rise">
        <WordReveal as="h3" shine className="font-display text-xl font-bold">{r.ctaTitle}</WordReveal>
        <p className="mt-1 text-sm text-muted-foreground">{r.ctaDesc}</p>
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link to="/generations" className="btn-ghost inline-flex items-center gap-2">
            <Users className="h-4 w-4" />
            {r.viewGens}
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
