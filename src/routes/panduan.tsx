import { DocPage } from "../components/DocPage";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight,
  Bot,
  Check,
  ChevronLeft,
  ChevronRight,
  Hash,
  Link2,
  PartyPopper,
  Pause,
  Play,
  ShieldCheck,
  Users,
  Video,
  type LucideIcon,
} from "lucide-react";
import { CN_TAGS } from "../lib/cn-check";
import { GEN_RULES, SELECTION_HASHTAG } from "../lib/site-config";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/panduan")({
  head: () =>
    seo({
      title: "Panduan Bergabung Five Fail",
      description:
        "Panduan bergabung Five Fail: buka halaman Join, masuk grup WhatsApp, siapkan akun dan karya.",
      path: "/panduan",
      jsonLd: graph(
        webPageLd("WebPage", { name: "Panduan Bergabung Five Fail", description: "Panduan bergabung Five Fail: buka halaman Join, masuk grup WhatsApp, siapkan akun dan karya.", path: "/panduan" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Panduan Bergabung", path: "/panduan" }]),
      ),
    }),
  component: PanduanPage,
});

const STEP_MS = 4200;

const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

/* ── Scene: tiap langkah punya animasi mini sendiri ───────────────────────── */

function BotBubble({ delay, children }: { delay: number; children: ReactNode }) {
  return (
    <div className="pg-pop flex items-start gap-2" style={{ animationDelay: `${delay}ms` }}>
      <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full border border-border bg-card text-primary">
        <Bot className="h-4 w-4" aria-hidden />
      </span>
      <div className="rounded-2xl rounded-tl-sm border border-border bg-card px-3 py-2 text-sm">{children}</div>
    </div>
  );
}

function SceneJoin() {
  const links = ["Grup Seleksi"];
  return (
    <div className="space-y-2.5">
      {links.map((l, i) => (
        <div
          key={l}
          className="pg-pop flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-3 text-sm font-semibold"
          style={{ animationDelay: `${200 + i * 650}ms` }}
        >
          <Link2 className="h-4 w-4 shrink-0" aria-hidden />
          <span className="flex-1">{l}</span>
          <ArrowRight className="h-4 w-4 shrink-0" aria-hidden />
        </div>
      ))}
    </div>
  );
}

function SceneGroup() {
  return (
    <div className="space-y-3">
      <BotBubble delay={200}>Selamat datang di grup Five Fail!</BotBubble>
      <BotBubble delay={1100}>Baca deskripsi grup, lalu kenalkan diri.</BotBubble>
      <div className="pg-pop flex justify-end" style={{ animationDelay: "2000ms" }}>
        <span className="rounded-2xl rounded-br-sm bg-secondary px-3 py-2 text-sm">Halo, saya mau gabung</span>
      </div>
    </div>
  );
}

function ScenePrepare() {
  return (
    <div className="space-y-3">
      <div className="pg-pop rounded-xl border border-border bg-card p-3" style={{ animationDelay: "150ms" }}>
        <p className="text-xs font-semibold">Nama tampilan TikTok (CN) memuat salah satu tag:</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CN_TAGS.map((t) => (
            <span key={t} className="chip normal-case tracking-normal">
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="pg-pop flex gap-3 rounded-xl border border-border bg-card p-3" style={{ animationDelay: "900ms" }}>
        <Video className="h-6 w-6 shrink-0 text-primary" aria-hidden />
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Caption video</p>
          <p className="mt-1 font-mono text-xs">preset keren #{SELECTION_HASHTAG}</p>
        </div>
      </div>
    </div>
  );
}

function SceneResult() {
  return (
    <div className="text-center">
      <div
        className="pg-tick mx-auto grid h-11 w-11 place-items-center rounded-full border border-border bg-card text-primary"
        style={{ animationDelay: "150ms" }}
      >
        <PartyPopper className="h-7 w-7" aria-hidden />
      </div>
      <p className="pg-pop mt-3 font-display text-base font-bold" style={{ animationDelay: "450ms" }}>
        Resmi jadi bagian marga
      </p>
      <div className="pg-pop mt-3 grid gap-1.5 text-left" style={{ animationDelay: "800ms" }}>
        {GEN_RULES.map((g) => (
          <div key={g.gen} className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs">
            <span className="font-mono font-bold">{g.gen}</span>
            <span className="truncate text-muted-foreground">{g.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ── Data langkah ─────────────────────────────────────────────────────────── */

interface StepInfo {
  title: string;
  desc: ReactNode;
  icon: LucideIcon;
  screen: string;
  Scene: () => ReactNode;
}

const STEPS: StepInfo[] = [
  {
    title: "Buka halaman Join",
    icon: Link2,
    screen: "fivepail.my.id/join",
    Scene: SceneJoin,
    desc: "Klik link Grup Seleksi.",
  },
  {
    title: "Masuk grup",
    icon: Users,
    screen: "WhatsApp · grup",
    Scene: SceneGroup,
    desc: "Baca deskripsi grup, kenalkan diri, lalu ikuti arahan admin.",
  },
  {
    title: "Siapkan akun & karya",
    icon: Video,
    screen: "TikTok",
    Scene: ScenePrepare,
    desc: (
      <>
        Pasang tag marga di nama tampilan dan siapkan video dengan{" "}
        <span className="font-mono font-bold text-foreground">#{SELECTION_HASHTAG}</span>.
      </>
    ),
  },
  {
    title: "Gabung marga",
    icon: PartyPopper,
    screen: "WhatsApp · grup",
    Scene: SceneResult,
    desc: "Admin mengarahkan kamu ke Gen yang sesuai.",
  },
];

/* ── Muncul saat di-scroll ────────────────────────────────────────────────── */

function Reveal({ children, delay = 0 }: { children: ReactNode; delay?: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      setOn(true);
      return;
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setOn(true);
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <div ref={ref} className="pg-reveal" data-in={on} style={{ transitionDelay: `${delay}ms` }}>
      {children}
    </div>
  );
}

/* ── Halaman ──────────────────────────────────────────────────────────────── */

function PanduanPage() {
  const [step, setStep] = useState(0);
  const [playing, setPlaying] = useState(true);
  const [run, setRun] = useState(0); // naik tiap user interaksi, mengulang timer + progress bar

  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) setPlaying(false);
  }, []);

  useEffect(() => {
    if (!playing) return;
    const t = window.setTimeout(() => setStep((s) => (s + 1) % STEPS.length), STEP_MS);
    return () => window.clearTimeout(t);
  }, [step, playing, run]);

  const go = (i: number) => {
    setStep((i + STEPS.length) % STEPS.length);
    setRun((r) => r + 1);
  };
  const togglePlay = () => {
    setPlaying((p) => !p);
    setRun((r) => r + 1);
  };

  const current = STEPS[step];
  const Scene = current.Scene;

  return (
    <DocPage
      title="Panduan Bergabung"
      intro="Empat langkah untuk bergabung. Animasi berjalan otomatis, klik langkah mana saja untuk melihatnya."
      sections={[
        { title: "Langkah bergabung", body: (
      <section className="grid gap-4" aria-label="Animasi langkah bergabung">
        {/* Layar animasi */}
        <div className="">
          <div className="glass-card overflow-hidden">
            <div className="flex items-center gap-1.5 border-b border-border bg-secondary/60 px-3 py-2">
              <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden />
              <span className="h-2.5 w-2.5 rounded-full bg-border" aria-hidden />
              <span className="ml-2 truncate font-mono text-[11px] text-muted-foreground">{current.screen}</span>
              <span className="ml-auto font-mono text-[11px] font-bold text-muted-foreground">
                {step + 1} / {STEPS.length}
              </span>
            </div>
            <div className="min-h-[21rem] p-4" aria-live="polite">
              <div key={`${step}-${run}`}>
                <Scene />
              </div>
            </div>
          </div>
          <p className="mt-2 text-center text-[11px] text-muted-foreground">
            Data pada animasi hanya contoh, bukan data asli.
          </p>

          <div className="mt-3 flex items-center justify-center gap-2">
            <button onClick={() => go(step - 1)} className="btn-ghost px-3 py-2" aria-label="Langkah sebelumnya">
              <ChevronLeft className="h-4 w-4" aria-hidden />
            </button>
            <button
              onClick={togglePlay}
              className="btn-ghost px-4 py-2"
              aria-label={playing ? "Jeda animasi" : "Putar animasi"}
            >
              {playing ? <Pause className="h-4 w-4" aria-hidden /> : <Play className="h-4 w-4" aria-hidden />}
              {playing ? "Jeda" : "Putar"}
            </button>
            <button onClick={() => go(step + 1)} className="btn-ghost px-3 py-2" aria-label="Langkah berikutnya">
              <ChevronRight className="h-4 w-4" aria-hidden />
            </button>
          </div>
        </div>

        {/* Daftar langkah */}
        <ol className="space-y-2">
          {STEPS.map((s, i) => {
            const active = i === step;
            const done = i < step;
            const Icon = s.icon;
            return (
              <li key={s.title}>
                <button
                  onClick={() => go(i)}
                  aria-current={active ? "step" : undefined}
                  className={`glass-card glass-card-hover relative w-full overflow-hidden px-4 py-3 text-left transition-colors ${
                    active ? "!border-foreground" : ""
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span
                      className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display text-sm font-bold ${
                        active || done
                          ? "border border-border bg-card text-primary"
                          : "border border-border text-muted-foreground"
                      }`}
                    >
                      {done ? <Check className="h-4 w-4" aria-hidden /> : i + 1}
                    </span>
                    <span className={`flex-1 font-semibold ${active ? "" : "text-muted-foreground"}`}>{s.title}</span>
                    <Icon className={`h-4 w-4 shrink-0 ${active ? "" : "text-muted-foreground"}`} aria-hidden />
                  </div>

                  {active && (
                    <p className="mt-2 pl-11 text-sm leading-relaxed text-muted-foreground">{s.desc}</p>
                  )}

                  {active && playing && (
                    <span className="absolute inset-x-0 bottom-0 h-0.5 bg-secondary" aria-hidden>
                      <span
                        key={`${step}-${run}`}
                        className="pg-fill block h-full bg-primary"
                        style={cssVars({ "--pg-ms": `${STEP_MS}ms` })}
                      />
                    </span>
                  )}
                </button>
              </li>
            );
          })}
        </ol>
      </section>
        ) },
        { title: "Yang perlu kamu siapkan", body: (
        <div className="mt-4 grid gap-3 ">
          <Reveal>
            <div className="glass-card h-full p-5">
              <ShieldCheck className="h-5 w-5" aria-hidden />
              <p className="mt-3 font-semibold">Tag di nama tampilan</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Nama tampilan TikTok (yang tampil di atas @username) wajib memuat {CN_TAGS.join(", ")}.
              </p>
            </div>
          </Reveal>
          <Reveal delay={180}>
            <div className="glass-card h-full p-5">
              <Hash className="h-5 w-5" aria-hidden />
              <p className="mt-3 font-semibold">Hashtag #{SELECTION_HASHTAG}</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Wajib ada di caption karyamu, dan video diposting dari akunmu sendiri.
              </p>
            </div>
          </Reveal>
        </div>
        ) },
        { title: "Penempatan generasi", body: (
        <div className="mt-4 grid gap-3 ">
          {GEN_RULES.map((g, i) => (
            <Reveal key={g.gen} delay={i * 90}>
              <div className="glass-card h-full p-5">
                <span className="chip">{g.gen}</span>
                <p className="mt-3 font-semibold">{g.label}</p>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{g.desc}</p>
              </div>
            </Reveal>
          ))}
        </div>
        ) },
      ]}
    >
      <Reveal>
        <div className="glass-card mt-8 p-5 text-center">
          <p className="font-display text-base font-bold">Siap mulai?</p>
          <p className="mt-1 text-sm text-muted-foreground">Buka halaman Join dan masuk ke grup seleksi.</p>
          <Link to="/join" className="btn-primary mt-5 inline-flex">
            Buka halaman Join <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </Reveal>
    </DocPage>
  );
}
