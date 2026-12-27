import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import {
  ArrowRight,
  Bot,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Hash,
  KeyRound,
  Link2,
  PartyPopper,
  Pause,
  Play,
  ScanSearch,
  ScrollText,
  ShieldCheck,
  User,
  Video,
  type LucideIcon,
} from "lucide-react";
import { CN_TAGS } from "../lib/cn-check";
import { GEN_RULES, SELECTION_HASHTAG, SELECTION_OTP_TTL_MS } from "../lib/site-config";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";
import { WordReveal } from "../components/WordReveal";

export const Route = createFileRoute("/panduan")({
  head: () =>
    seo({
      title: "Panduan Seleksi Five Fail",
      description:
        "Panduan seleksi Five Fail: minta OTP di WhatsApp, cek akun TikTok, posting video dengan hashtag, sampai dinyatakan lolos.",
      path: "/panduan",
      jsonLd: graph(
        webPageLd("WebPage", { name: "Panduan Seleksi Five Fail", description: "Panduan seleksi Five Fail: minta OTP di WhatsApp, cek akun TikTok, posting video dengan hashtag, sampai dinyatakan lolos.", path: "/panduan" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Panduan Seleksi", path: "/panduan" }]),
      ),
    }),
  component: PanduanPage,
});

const STEP_MS = 4200;
const OTP_MINUTES = Math.round(SELECTION_OTP_TTL_MS / 60000);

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

function SceneOtp() {
  return (
    <div className="space-y-3">
      <div className="flex justify-end">
        <span className="rounded-2xl rounded-br-sm bg-secondary px-3 py-2 font-mono text-sm">
          <span className="pg-typing" style={cssVars({ "--pg-n": 8, "--pg-chars": "8ch" })}>
            .seleksi
          </span>
        </span>
      </div>

      <BotBubble delay={1500}>
        <p className="font-semibold">Seleksi Five Fail</p>
        <p className="mt-1 font-mono text-xs">
          ID : <b>PP3VPK</b>
        </p>
        <p className="font-mono text-xs">
          OTP : <b>123456</b>
        </p>
        <p className="mt-1 text-[11px] text-muted-foreground">Berlaku {OTP_MINUTES} menit</p>
      </BotBubble>

      <div className="pg-pop rounded-xl border border-border bg-card p-3" style={{ animationDelay: "2600ms" }}>
        <p className="text-[11px] font-semibold text-muted-foreground">Lalu isi di halaman /join</p>
        <div className="mt-2 grid grid-cols-2 gap-2 font-mono text-xs">
          <span className="rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5">PP3VPK</span>
          <span className="rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5">123456</span>
        </div>
        <span className="btn-primary mt-2 w-full justify-center py-1.5 text-xs">
          <ShieldCheck className="h-3.5 w-3.5" aria-hidden /> Verifikasi OTP
        </span>
      </div>
    </div>
  );
}

function SceneRules() {
  const rules = [
    "Aktif posting konten: preset/AMV/edit atau anime/manga/manhwa",
    `Pakai hashtag #${SELECTION_HASHTAG} di video verifikasi`,
    "Bersedia ganti nama TikTok sesuai format marga maksimal 1x24 jam setelah lolos",
  ];
  return (
    <div className="space-y-2.5">
      {rules.map((r, i) => (
        <div
          key={r}
          className="pg-pop flex items-start gap-2.5 rounded-xl border border-border bg-card px-3 py-2.5 text-sm"
          style={{ animationDelay: `${200 + i * 650}ms` }}
        >
          <span
            className="pg-tick mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border border-border bg-card text-primary"
            style={{ animationDelay: `${450 + i * 650}ms` }}
          >
            <Check className="h-3 w-3" aria-hidden />
          </span>
          <span className="leading-snug">{r}</span>
        </div>
      ))}
      <span
        className="pg-pop btn-primary w-full justify-center py-2 text-xs"
        style={{ animationDelay: `${200 + rules.length * 650}ms` }}
      >
        Saya mengerti, lanjut <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </span>
    </div>
  );
}

function SceneProfile() {
  return (
    <div className="space-y-3">
      <div className="pg-pop rounded-xl border border-border bg-card p-3" style={{ animationDelay: "150ms" }}>
        <p className="text-[11px] font-semibold text-muted-foreground">Username TikTok</p>
        <div className="mt-1.5 rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5 font-mono text-xs">
          @<span className="pg-typing" style={cssVars({ "--pg-n": 8, "--pg-chars": "8ch" })}>usernamu</span>
        </div>
      </div>

      <div
        className="pg-pop flex items-center gap-3 rounded-xl border border-border bg-secondary/50 p-3"
        style={{ animationDelay: "1500ms" }}
      >
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border bg-card text-sm font-bold text-primary">
          N
        </span>
        <div className="min-w-0 flex-1 leading-snug">
          <p className="truncate text-sm font-bold">
            <mark className="rounded border border-border bg-card px-1 text-primary">𝟓𝐅</mark> Nama Kamu
          </p>
          <p className="truncate text-xs text-muted-foreground">@usernamu</p>
          <p className="mt-0.5 font-mono text-xs font-bold">1.240 followers</p>
        </div>
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden />
      </div>

      <div className="pg-pop rounded-xl border border-border bg-card p-3" style={{ animationDelay: "2300ms" }}>
        <p className="text-xs font-semibold">Nama tampilan (CN) harus memuat salah satu tag:</p>
        <div className="mt-2 flex flex-wrap gap-1.5">
          {CN_TAGS.map((t) => (
            <span key={t} className="chip normal-case tracking-normal">
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function SceneVideo() {
  return (
    <div className="space-y-3">
      <div className="pg-pop flex gap-3 rounded-xl border border-border bg-card p-3" style={{ animationDelay: "150ms" }}>
        <div className="grid h-24 w-16 shrink-0 place-items-center rounded-lg border border-border bg-card text-primary">
          <Video className="h-6 w-6" aria-hidden />
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-semibold text-muted-foreground">Caption video</p>
          <p className="mt-1.5 overflow-hidden font-mono text-xs leading-relaxed">
            <span className="pg-typing" style={cssVars({ "--pg-n": 23, "--pg-chars": "23ch" })}>
              preset keren #{SELECTION_HASHTAG}
            </span>
          </p>
          <p className="mt-2 text-[11px] leading-snug text-muted-foreground">
            Posting dari akun yang tadi dicek, caption menggambarkan kontenmu.
          </p>
        </div>
      </div>

      <span
        className="pg-pop btn-ghost w-full justify-center py-2 text-xs"
        style={{ animationDelay: "1700ms" }}
      >
        <Copy className="h-3.5 w-3.5" aria-hidden /> Salin #{SELECTION_HASHTAG}
      </span>
    </div>
  );
}

function SceneLink() {
  return (
    <div className="space-y-3">
      <div className="pg-pop rounded-xl border border-border bg-card p-3" style={{ animationDelay: "150ms" }}>
        <p className="text-[11px] font-semibold text-muted-foreground">Link video</p>
        <div className="mt-1.5 flex items-center gap-2 rounded-lg border border-border bg-secondary/50 px-2.5 py-1.5 font-mono text-xs">
          <Link2 className="h-3.5 w-3.5 shrink-0" aria-hidden />
          <span className="min-w-0 overflow-hidden">
            <span className="pg-typing" style={cssVars({ "--pg-n": 26, "--pg-chars": "26ch" })}>
              tiktok.com/@kamu/video/123
            </span>
          </span>
        </div>
        <p className="mt-2 text-[11px] text-muted-foreground">
          Wajib ada <span className="font-mono font-bold text-foreground">#{SELECTION_HASHTAG}</span> di postingan.
        </p>
      </div>
      <span className="pg-pop btn-primary w-full justify-center py-2 text-xs" style={{ animationDelay: "1500ms" }}>
        Kirim &amp; verifikasi <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </span>
    </div>
  );
}

function SceneAi() {
  const checks = [
    `Hashtag #${SELECTION_HASHTAG} ditemukan`,
    "Caption dibaca AI",
    "Tipe konten terdeteksi: preset/AMV",
  ];
  return (
    <div className="space-y-3">
      <div className="relative overflow-hidden rounded-xl border border-border bg-card p-4 text-foreground">
        <div className="flex items-center gap-3">
          <ScanSearch className="h-8 w-8 shrink-0 text-primary" aria-hidden />
          <div className="leading-snug">
            <p className="text-sm font-semibold">AI menganalisis video...</p>
            <p className="text-xs text-muted-foreground">Jangan tutup halaman ini</p>
          </div>
        </div>
        <span className="pg-scan absolute inset-x-0 top-0 h-6 bg-gradient-to-b from-secondary/70 to-transparent" aria-hidden />
      </div>

      <ul className="space-y-2">
        {checks.map((c, i) => (
          <li
            key={c}
            className="pg-pop flex items-center gap-2.5 rounded-xl border border-border bg-card px-3 py-2 text-sm"
            style={{ animationDelay: `${900 + i * 800}ms` }}
          >
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden />
            {c}
          </li>
        ))}
      </ul>
    </div>
  );
}

function SceneResult() {
  return (
    <div className="text-center">
      <div
        className="pg-tick mx-auto grid h-14 w-14 place-items-center rounded-full border border-border bg-card text-primary"
        style={{ animationDelay: "150ms" }}
      >
        <PartyPopper className="h-7 w-7" aria-hidden />
      </div>
      <p className="pg-pop mt-3 font-display text-xl font-bold" style={{ animationDelay: "450ms" }}>
        Yayy, Kamu Lolos!
      </p>
      <p className="pg-pop mt-1 text-xs text-muted-foreground" style={{ animationDelay: "700ms" }}>
        Generasi ditentukan otomatis dari kontenmu dan jumlah followers.
      </p>

      <div className="pg-pop mt-3 grid gap-1.5 text-left" style={{ animationDelay: "1000ms" }}>
        {GEN_RULES.map((g) => (
          <div key={g.gen} className="flex items-center gap-2 rounded-lg border border-border bg-card px-2.5 py-1.5 text-xs">
            <span className="font-mono font-bold">{g.gen}</span>
            <span className="truncate text-muted-foreground">{g.label}</span>
          </div>
        ))}
      </div>

      <span className="pg-pop btn-primary mt-3 w-full justify-center py-2 text-xs" style={{ animationDelay: "1400ms" }}>
        Gabung Grup <ArrowRight className="h-3.5 w-3.5" aria-hidden />
      </span>
      <p className="pg-pop mt-2 flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground" style={{ animationDelay: "1700ms" }}>
        <Clock className="h-3 w-3" aria-hidden /> Segera minta bergabung sebelum batas waktu habis
      </p>
    </div>
  );
}

/* ── Data langkah (urutannya sama dengan halaman /join) ───────────────────── */

interface StepInfo {
  title: string;
  desc: ReactNode;
  icon: LucideIcon;
  screen: string;
  Scene: () => ReactNode;
}

const STEPS: StepInfo[] = [
  {
    title: "Minta ID & OTP",
    icon: KeyRound,
    screen: "WhatsApp · grup",
    Scene: SceneOtp,
    desc: (
      <>
        Ketik <code className="font-mono font-bold text-foreground">.seleksi</code> di grup WhatsApp. Bot membalas ID
        Seleksi dan kode OTP. Masukkan keduanya di halaman Join. Kode berlaku {OTP_MINUTES} menit.
      </>
    ),
  },
  {
    title: "Baca syarat",
    icon: ScrollText,
    screen: "fivepail.my.id/join",
    Scene: SceneRules,
    desc: "Baca syarat join Five Fail, termasuk kesediaan mengganti nama TikTok sesuai format marga setelah lolos.",
  },
  {
    title: "Cek profil TikTok",
    icon: User,
    screen: "fivepail.my.id/join",
    Scene: SceneProfile,
    desc: "Masukkan username TikTok lalu cek profil. Nama tampilan (bukan @username) harus memuat salah satu tag CN.",
  },
  {
    title: "Siapkan video",
    icon: Video,
    screen: "TikTok",
    Scene: SceneVideo,
    desc: (
      <>
        Posting satu video dari akun yang tadi dicek. Tulis{" "}
        <span className="font-mono font-bold text-foreground">#{SELECTION_HASHTAG}</span> di caption, dan buat caption
        yang menggambarkan kontenmu.
      </>
    ),
  },
  {
    title: "Kirim link video",
    icon: Link2,
    screen: "fivepail.my.id/join",
    Scene: SceneLink,
    desc: "Tempel link video yang sudah diposting, lalu kirim untuk diverifikasi.",
  },
  {
    title: "AI memverifikasi",
    icon: ScanSearch,
    screen: "fivepail.my.id/join",
    Scene: SceneAi,
    desc: "Sistem memeriksa hashtag dan CN, lalu AI membaca caption untuk menentukan jenis kontenmu.",
  },
  {
    title: "Lolos & gabung grup",
    icon: PartyPopper,
    screen: "fivepail.my.id/join",
    Scene: SceneResult,
    desc: "Kamu ditempatkan di Gen 1, 2, atau 3. Klik Gabung Grup dan segera minta bergabung di WhatsApp sebelum batas waktu habis.",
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
    <main className="mx-auto max-w-5xl px-4 pb-20 pt-8">
      <header className="mx-auto max-w-2xl text-center">
        <span className="chip">
          <ScrollText className="h-3.5 w-3.5" aria-hidden /> Panduan
        </span>
        <WordReveal as="h1" className="mt-4 font-display text-3xl font-bold tracking-tight md:text-4xl">
          Panduan Seleksi Five Fail
        </WordReveal>
        <p className="mt-3 text-pretty text-muted-foreground">
          Tujuh langkah dari minta OTP sampai masuk grup. Animasi di bawah berjalan otomatis, klik langkah mana saja
          untuk melihatnya.
        </p>
      </header>

      <section className="mt-10 grid gap-6 md:grid-cols-[1fr_1.05fr] md:items-start" aria-label="Animasi langkah seleksi">
        {/* Layar animasi */}
        <div className="md:sticky md:top-6 md:order-2">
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
        <ol className="space-y-2 md:order-1">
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

      {/* Catatan penting */}
      <section className="mt-16">
        <Reveal>
          <h2 className="font-display text-2xl font-bold">Yang perlu kamu siapkan</h2>
        </Reveal>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
          <Reveal>
            <div className="glass-card h-full p-5">
              <Clock className="h-5 w-5" aria-hidden />
              <p className="mt-3 font-semibold">OTP cuma {OTP_MINUTES} menit</p>
              <p className="mt-1 text-sm leading-relaxed text-muted-foreground">
                Kalau kedaluwarsa, ketik <span className="font-mono font-bold text-foreground">.seleksi</span> lagi di
                grup untuk dapat ID dan OTP baru.
              </p>
            </div>
          </Reveal>
          <Reveal delay={90}>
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
                Wajib ada di caption video verifikasi, dan video harus diposting dari akun yang kamu cek di langkah 3.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mt-12">
        <Reveal>
          <h2 className="font-display text-2xl font-bold">Penempatan generasi</h2>
          <p className="mt-1 text-sm text-muted-foreground">Ditentukan otomatis dari caption dan jumlah followers.</p>
        </Reveal>
        <div className="mt-4 grid gap-3 md:grid-cols-3">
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
      </section>

      <Reveal>
        <div className="glass-card mt-12 p-8 text-center">
          <p className="font-display text-xl font-bold">Siap mulai?</p>
          <p className="mt-1 text-sm text-muted-foreground">Ketik .seleksi di grup, lalu lanjut ke halaman Join.</p>
          <Link to="/join" className="btn-primary mt-5 inline-flex">
            Mulai seleksi <ArrowRight className="h-4 w-4" aria-hidden />
          </Link>
        </div>
      </Reveal>
    </main>
  );
       }
