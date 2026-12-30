import { createFileRoute, Link } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect, useMemo, useState } from "react";
import {
  ShieldCheck,
  Sparkles,
  Users,
  Zap,
  ArrowRight,
  ArrowLeft,
  BadgeCheck,
  TrendingUp,
  Loader2,
  CheckCircle2,
  AlertCircle,
  PartyPopper,
  Copy,
  Check,
  XCircle,
} from "lucide-react";
import { CreatorCredit } from "../components/CreatorCredit";
import { AnimatedCounter } from "../components/AnimatedCounter";
import {
  WA_URL_SELECTION,
  WA_URL_BY_GEN,
  GEN_MEMBER_COUNTS,
  GEN_RULES,
  SELECTION_HASHTAG,
  SELECTION_API_BASE,
  VISIT_COUNTER_WORKSPACE,
} from "../lib/site-config";
import { useI18n } from "../lib/i18n";
import { join } from "../lib/i18n-join";
import { detectCnTag, CN_TAGS } from "../lib/cn-check";
import { hitVisitCounter, formatCompact } from "../lib/visit-counter";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

export const Route = createFileRoute("/join")({
  head: () =>
    seo({
      title: "Join Five Fail",
      description:
        "Daftar ke Five Fail lewat seleksi ID + OTP dan verifikasi akun TikTok. Selalu open recruitment untuk editor, creator preset, AMV, dan kreator anime.",
      path: "/join",
      jsonLd: graph(
        webPageLd("WebPage", { name: "Join Five Fail", description: "Daftar ke Five Fail lewat seleksi ID + OTP dan verifikasi akun TikTok. Selalu open recruitment untuk editor, creator preset, AMV, dan kreator anime.", path: "/join" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Join", path: "/join" }]),
      ),
    }),
  component: JoinPage,
});

const totalMembers = GEN_MEMBER_COUNTS.reduce((sum, g) => sum + g.count, 0);
const genTints = ["var(--accent-2)", "var(--accent-3)", "var(--accent-4)"];
const TOTAL_STEPS = 7;

type TikTokProfile = {
  username: string;
  nickname: string;
  avatarUrl: string;
  bio: string;
  followerCount: number;
};

type GenResult = { gen: string; label: string; desc: string; detectedAs: string; aiReason: string };

async function callSelectionApi<T>(action: string, body: unknown): Promise<T> {
  const res = await fetch(`${SELECTION_API_BASE}/${action}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string } & T;
  if (!res.ok || !data.ok) {
    throw new Error(data.error ?? "Terjadi kesalahan. Coba lagi.");
  }
  return data;
}

/** Ambil link grup WA sesuai gen hasil seleksi; fallback ke link seleksi kalau gen tak dikenali. */
function getWaUrlForGen(gen: string): string {
  return (WA_URL_BY_GEN as Record<string, string>)[gen] ?? WA_URL_SELECTION;
}

function ErrorNote({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="mt-4 flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/5 px-3.5 py-2.5 text-sm leading-snug text-destructive">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function StepHeader({
  step,
  total,
  title,
  desc,
}: {
  step: number;
  total: number;
  title: string;
  desc?: string;
}) {
  return (
    <div className="mb-6">
      <div className="mb-4 flex items-center gap-1.5">
        {Array.from({ length: total }).map((_, i) => (
          <span
            key={i}
            className="h-1.5 flex-1 rounded-full transition-colors duration-300"
            style={{ background: i < step ? "var(--primary)" : "var(--secondary)" }}
          />
        ))}
      </div>
      <p className="font-mono text-[0.65rem] font-bold text-muted-foreground ">
        Langkah {step} / {total}
      </p>
      <h2 className="font-display mt-1.5 text-balance text-base leading-snug font-bold">{title}</h2>
      {desc && <p className="mt-1.5 text-pretty text-sm leading-relaxed text-muted-foreground">{desc}</p>}
    </div>
  );
}

/** Label kecil + input, dibungkus konsisten supaya jaraknya rapih di semua step. */
function Field({
  label,
  htmlFor,
  children,
}: {
  label: string;
  htmlFor?: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <label htmlFor={htmlFor} className="block text-xs font-semibold text-muted-foreground">
        {label}
      </label>
      {children}
    </div>
  );
}

function JoinPage() {
  const { t } = useI18n();
  const j = join;

  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1, OTP
  const [selectionId, setSelectionId] = useState("");
  const [otp, setOtp] = useState("");

  // Step 3, TikTok profile + cek CN
  const [username, setUsername] = useState("");
  const [profile, setProfile] = useState<TikTokProfile | null>(null);
  // CN = nama tampilan (yang di atas @username), bukan @username-nya
  const cn = useMemo(() => (profile ? detectCnTag(profile.nickname) : null), [profile]);

  // Step 4, persiapan video (salin hashtag)
  const [copied, setCopied] = useState(false);

  // Step 5, link video
  const [videoUrl, setVideoUrl] = useState("");

  // Step 7, result
  const [result, setResult] = useState<GenResult | null>(null);

  // Jumlah kunjungan halaman (null = belum termuat / counter belum dikonfigurasi)
  const [visits, setVisits] = useState<number | null>(null);
  const [visitsDone, setVisitsDone] = useState(false);
  useEffect(() => {
    let alive = true;
    hitVisitCounter().then((n) => {
      if (!alive) return;
      setVisits(n);
      setVisitsDone(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  // Countdown sederhana untuk kesan "batas waktu" seperti referensi
  const [secondsLeft, setSecondsLeft] = useState(5 * 60);
  useEffect(() => {
    if (step !== 7) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [step]);
  const countdown = useMemo(() => {
    const m = Math.floor(secondsLeft / 60)
      .toString()
      .padStart(2, "0");
    const s = (secondsLeft % 60).toString().padStart(2, "0");
    return `${m}:${s}`;
  }, [secondsLeft]);

  async function handleVerifyOtp() {
    setError(null);
    if (!selectionId.trim() || !otp.trim()) {
      setError("ID Seleksi dan Kode OTP wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      await callSelectionApi("verify-otp", { id: selectionId.trim().toUpperCase(), otp: otp.trim() });
      setStep(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal verifikasi OTP.");
    } finally {
      setLoading(false);
    }
  }

  async function handleFetchProfile() {
    setError(null);
    if (!username.trim()) {
      setError("Username TikTok wajib diisi.");
      return;
    }
    setLoading(true);
    try {
      const data = await callSelectionApi<{ profile: TikTokProfile }>("tiktok-profile", {
        id: selectionId.trim().toUpperCase(),
        username: username.trim(),
      });
      setProfile(data.profile);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal mengambil profil TikTok.");
    } finally {
      setLoading(false);
    }
  }

  async function handleCopyHashtag() {
    try {
      await navigator.clipboard.writeText(`#${SELECTION_HASHTAG}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // clipboard tidak tersedia, abaikan, hashtag tetap terlihat di layar
    }
  }

  /** Langkah 5 → 6: kirim link, AI memverifikasi video, lalu ke langkah 7. */
  async function handleVerifyPost() {
    setError(null);
    if (!videoUrl.trim()) {
      setError("Link video TikTok wajib diisi.");
      return;
    }
    if (!cn?.valid) {
      setError("CN akun belum memakai tag yang diminta. Kembali ke langkah 3.");
      return;
    }
    setStep(6);
    setLoading(true);
    try {
      const data = await callSelectionApi<GenResult>("verify-post", {
        id: selectionId.trim().toUpperCase(),
        videoUrl: videoUrl.trim(),
      });
      setResult(data);
      setSecondsLeft(5 * 60);
      setStep(7);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Verifikasi video gagal.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="relative min-h-[calc(100vh-64px)] px-4 pb-12">
      {/* ── Hero ───────────────────────────────────────────────── */}
      <section className="mx-auto max-w-4xl pt-4 text-center">
        <span className="chip">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {j.badge}
        </span>
        <h1 className="font-display mt-5 text-balance text-2xl font-bold tracking-tight md:text-3xl">
          {j.title}
        </h1>
        <p className="mx-auto mt-4 max-w-xl text-pretty leading-relaxed text-muted-foreground">
          {j.desc}
        </p>

        <div className="mx-auto mt-7 flex max-w-2xl flex-wrap items-center justify-center gap-2.5">
          <span className="chip">
            <TrendingUp className="h-3.5 w-3.5" />
            <AnimatedCounter value={totalMembers} suffix="+" /> {t.common.members}
          </span>
          <span className="chip">
            <BadgeCheck className="h-3.5 w-3.5" />
            100% Gratis
          </span>
          <span className="chip">
            <Zap className="h-3.5 w-3.5" />
            3 Generasi Aktif
          </span>
        </div>
      </section>

      {/* ── Wizard seleksi ─────────────────────────────────────── */}
      <section className="mx-auto mt-8 max-w-xl">
        <article className="glass-card p-4 md:p-5">
          {/* Step 1: Verifikasi OTP */}
          {step === 1 && (
            <>
              <StepHeader step={1} total={TOTAL_STEPS} title="Verifikasi Seleksi" />
              <a href={WA_URL_SELECTION} target="_blank" rel="noopener" className="btn-primary w-full justify-center">
                Dapatkan Kode OTP
              </a>
              <p className="mt-2.5 text-center text-xs leading-relaxed text-muted-foreground">
                Ketik <span className="font-mono font-bold text-foreground">.seleksi</span> di grup untuk meminta ID
                + kode OTP dari bot.
              </p>

              <div className="mt-6 space-y-3.5">
                <Field label="Masukkan ID Seleksi" htmlFor="selectionId">
                  <input
                    id="selectionId"
                    value={selectionId}
                    onChange={(e) => setSelectionId(e.target.value)}
                    placeholder="Contoh: PP3VPK"
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-mono uppercase outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </Field>
                <Field label="Masukkan Kode OTP" htmlFor="otp">
                  <input
                    id="otp"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    placeholder="6 digit"
                    inputMode="numeric"
                    className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm font-mono outline-none focus:ring-2 focus:ring-[var(--ring)]"
                  />
                </Field>
              </div>

              <ErrorNote message={error} />

              <button onClick={handleVerifyOtp} disabled={loading} className="btn-primary mt-6 w-full justify-center">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <ShieldCheck className="h-4 w-4" />}
                Verifikasi OTP
              </button>
            </>
          )}

          {/* Step 2: Syarat & Ketentuan */}
          {step === 2 && (
            <>
              <StepHeader
                step={2}
                total={TOTAL_STEPS}
                title="Syarat Join Five Fail"
                desc="Baca & pahami syarat di bawah sebelum lanjut."
              />

              <ol className="space-y-3 text-sm leading-relaxed">
                <li className="flex gap-2.5">
                  <Users className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Wajib aktif posting konten: preset/AMV/edit (Gen 1 & 3) atau konten anime/manga/manhwa (Gen 2).
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Wajib pakai hashtag <span className="font-mono font-bold">#{SELECTION_HASHTAG}</span> di video
                    verifikasi. AI akan membaca caption untuk menentukan generasimu secara otomatis.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>Bersedia ganti nama TikTok sesuai format marga maksimal 1x24 jam setelah lolos.</span>
                </li>
              </ol>

              <div className="mt-6 grid gap-2.5">
                {GEN_RULES.map((rule, i) => (
                  <div
                    key={rule.gen}
                    className="rounded-xl border px-3.5 py-3"
                    style={{
                      borderColor: `color-mix(in oklab, ${genTints[i]} 30%, transparent)`,
                      background: `color-mix(in oklab, ${genTints[i]} 8%, var(--black-2))`,
                    }}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-xs font-bold ">{rule.gen}</span>
                      <span
                        className="shrink-0 font-mono text-xs font-bold"
                        style={{ color: genTints[i] }}
                      >
                        {rule.minFollowers > 0
                          ? `${rule.minFollowers.toLocaleString("id-ID")}+ followers`
                          : "Bebas followers"}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
                      <span className="font-semibold text-foreground">{rule.label}.</span> {rule.desc}
                    </p>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex gap-3">
                <button onClick={() => setStep(1)} className="btn-ghost flex-1 justify-center">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button onClick={() => setStep(3)} className="btn-primary flex-1 justify-center">
                  Saya Mengerti
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

          {/* Step 3: Pendataan diri (username TikTok) */}
          {step === 3 && (
            <>
              <StepHeader
                step={3}
                total={TOTAL_STEPS}
                title="Pendataan Diri Anda"
                desc="Kami perlu memeriksa akun TikTok kamu."
              />

              <Field label="Masukkan Username TikTok Anda" htmlFor="ttUsername">
                <input
                  id="ttUsername"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value);
                    setProfile(null);
                  }}
                  placeholder="contoh: username"
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
              </Field>
              <button onClick={handleFetchProfile} disabled={loading} className="btn-ghost mt-3 w-full justify-center">
                {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
                Cek Profil
              </button>

              {profile && (
                <div className="mt-4 flex items-center gap-3 rounded-xl border border-border bg-secondary/50 p-3.5">
                  {profile.avatarUrl ? (
                    <img
                      src={profile.avatarUrl}
                      alt={profile.nickname}
                      className="h-12 w-12 shrink-0 rounded-full object-cover"
                    />
                  ) : (
                    <div className="grid h-12 w-12 shrink-0 place-items-center rounded-full bg-secondary text-xs text-muted-foreground">
                      N/A
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm leading-snug font-bold">{profile.nickname}</p>
                    <p className="truncate text-xs leading-snug text-muted-foreground">@{profile.username}</p>
                    {profile.bio && (
                      <p className="mt-0.5 truncate text-xs leading-snug text-muted-foreground">{profile.bio}</p>
                    )}
                    <p className="mt-1 font-mono text-xs font-bold text-brand">
                      {profile.followerCount.toLocaleString("id-ID")} followers
                    </p>
                  </div>
                  <CheckCircle2 className="ml-auto h-5 w-5 shrink-0 text-emerald-500" />
                </div>
              )}

              {profile && cn && (
                <div
                  className={
                    "mt-3 flex items-start gap-2 rounded-xl border px-3.5 py-3 text-sm leading-snug " +
                    (cn.valid
                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
                      : "border-destructive/30 bg-destructive/5 text-destructive")
                  }
                >
                  {cn.valid ? (
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
                  ) : (
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0" />
                  )}
                  <span>
                    {cn.valid ? (
                      <>
                        CN terdeteksi: tag <span className="font-bold">{cn.matched}</span> ada di nama{" "}
                        <span className="font-bold">{profile.nickname}</span>.
                      </>
                    ) : (
                      <>
                        CN <span className="font-bold">{profile.nickname}</span> belum memakai tag marga. Ganti
                        nama TikTok (yang tampil di atas @username) dengan salah satu tag di bawah, lalu klik{" "}
                        <span className="font-semibold">Cek Profil</span> lagi.
                      </>
                    )}
                  </span>
                </div>
              )}

              <div className="mt-3 rounded-xl border border-border bg-secondary/40 px-3.5 py-3">
                <p className="text-xs leading-relaxed text-muted-foreground">
                  CN wajib mengandung salah satu tag berikut:
                </p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CN_TAGS.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-lg border border-border bg-card px-2.5 py-1 text-sm font-semibold"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>

              <ErrorNote message={error} />

              <div className="mt-6 flex gap-3">
                <button onClick={() => setStep(2)} className="btn-ghost flex-1 justify-center">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button
                  onClick={() => setStep(4)}
                  disabled={!profile || !cn?.valid}
                  className="btn-primary flex-1 justify-center"
                >
                  Lanjut
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

          {/* Step 4: Persiapan video */}
          {step === 4 && (
            <>
              <StepHeader
                step={4}
                total={TOTAL_STEPS}
                title="Siapkan Video Verifikasi"
                desc="Posting satu video di akun TikTok kamu dengan ketentuan di bawah."
              />

              <ol className="space-y-3 text-sm leading-relaxed">
                <li className="flex gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>Video harus diposting dari akun @{profile?.username} (akun yang tadi dicek).</span>
                </li>
                <li className="flex gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Tulis hashtag <span className="font-mono font-bold">#{SELECTION_HASHTAG}</span> di caption.
                  </span>
                </li>
                <li className="flex gap-2.5">
                  <Sparkles className="mt-0.5 h-4 w-4 shrink-0 text-brand" />
                  <span>
                    Caption sebaiknya menggambarkan kontenmu (preset/AMV/edit atau anime/manga/manhwa) supaya AI
                    bisa menentukan generasi dengan tepat.
                  </span>
                </li>
              </ol>

              <button onClick={handleCopyHashtag} className="btn-ghost mt-5 w-full justify-center">
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
                {copied ? "Tersalin" : `Salin #${SELECTION_HASHTAG}`}
              </button>

              <div className="mt-6 flex gap-3">
                <button onClick={() => setStep(3)} className="btn-ghost flex-1 justify-center">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button onClick={() => setStep(5)} className="btn-primary flex-1 justify-center">
                  Video Sudah Diposting
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </>
          )}

          {/* Step 5: Link video */}
          {step === 5 && (
            <>
              <StepHeader
                step={5}
                total={TOTAL_STEPS}
                title="Hampir Selesai!"
                desc="Tempel link video yang sudah kamu posting."
              />

              <Field label="Masukkan Link Video Anda" htmlFor="videoUrl">
                <input
                  id="videoUrl"
                  value={videoUrl}
                  onChange={(e) => setVideoUrl(e.target.value)}
                  placeholder="https://www.tiktok.com/@user/video/..."
                  className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm outline-none focus:ring-2 focus:ring-[var(--ring)]"
                />
              </Field>
              <p className="mt-2.5 text-xs leading-relaxed text-muted-foreground">
                Wajib gunakan hashtag <span className="font-mono font-bold text-foreground">#{SELECTION_HASHTAG}</span>{" "}
                pada postingan video kamu.
              </p>

              <ErrorNote message={error} />

              <div className="mt-6 flex gap-3">
                <button onClick={() => setStep(4)} className="btn-ghost flex-1 justify-center">
                  <ArrowLeft className="h-4 w-4" />
                  Kembali
                </button>
                <button onClick={handleVerifyPost} disabled={loading} className="btn-primary flex-1 justify-center">
                  <ShieldCheck className="h-4 w-4" />
                  Konfirmasi
                </button>
              </div>
            </>
          )}

          {/* Step 6: AI memverifikasi video */}
          {step === 6 && (
            <>
              <StepHeader
                step={6}
                total={TOTAL_STEPS}
                title="AI Memverifikasi Video"
                desc="Kami memeriksa hashtag dan membaca caption videomu."
              />

              {loading ? (
                <div className="flex flex-col items-center py-6 text-center">
                  <Loader2 className="h-10 w-10 animate-spin text-muted-foreground" />
                  <p className="mt-4 text-sm font-semibold">AI menganalisis video...</p>
                  <p className="mt-1 text-xs leading-relaxed text-muted-foreground">
                    Mohon tunggu sebentar, jangan tutup halaman ini.
                  </p>
                </div>
              ) : (
                <>
                  <ErrorNote message={error} />
                  <div className="mt-6 flex gap-3">
                    <button
                      onClick={() => {
                        setError(null);
                        setStep(5);
                      }}
                      className="btn-ghost flex-1 justify-center"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Ubah Link
                    </button>
                    <button onClick={handleVerifyPost} className="btn-primary flex-1 justify-center">
                      <ShieldCheck className="h-4 w-4" />
                      Coba Lagi
                    </button>
                  </div>
                </>
              )}
            </>
          )}

          {/* Step 7: Hasil */}
          {step === 7 && result && (
            <div className="text-center">
              <div className="mx-auto grid h-11 w-11 place-items-center rounded-full bg-accent text-accent-foreground">
                <PartyPopper className="h-7 w-7" />
              </div>
              <h2 className="font-display mt-4 text-lg font-bold text-balance">Yayy, Kamu Lolos!</h2>
              <p className="mt-2 text-pretty text-sm leading-relaxed text-muted-foreground">
                Kamu diterima di Five Fail sebagai{" "}
                <span className="font-bold text-foreground">{result.gen}</span>: {result.label}.
              </p>
              <p className="mx-auto mt-2 max-w-sm text-pretty text-xs leading-relaxed text-muted-foreground">
                {result.desc}
              </p>

              {result.detectedAs && (
                <div className="mx-auto mt-4 max-w-sm rounded-xl border border-brand bg-brand-soft px-4 py-3">
                  <div className="inline-flex items-center gap-1.5 rounded-full border border-brand bg-brand-soft px-3 py-1">
                    <Sparkles className="h-3 w-3 shrink-0 text-brand" />
                    <span className="font-mono text-xs text-brand">
                      AI mendeteksi: <span className="font-bold">{result.detectedAs}</span>
                    </span>
                  </div>
                  {result.aiReason && (
                    <p className="mt-2 text-pretty text-xs leading-relaxed text-muted-foreground italic">
                      &ldquo;{result.aiReason}&rdquo;
                    </p>
                  )}
                </div>
              )}

              <a
                href={getWaUrlForGen(result.gen)}
                target="_blank"
                rel="noopener"
                className="btn-primary mt-6 w-full justify-center"
              >
                Gabung Grup
                <ArrowRight className="h-4 w-4" />
              </a>

              <div className="mt-4 flex items-center justify-center gap-2 rounded-xl border border-border bg-secondary/40 px-3.5 py-2.5">
                <p className="text-xs text-muted-foreground">Batas waktu bergabung</p>
                <span className="font-mono text-sm font-bold tabular-nums text-brand">{countdown}</span>
              </div>
              <p className="mt-2.5 text-xs text-muted-foreground">Segera minta bergabung di WhatsApp.</p>
            </div>
          )}
        </article>

        <div className="mt-5 text-center">
          <Link
            to="/panduan"
            className="mb-2 block text-sm font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            Bingung? Lihat panduan seleksi
          </Link>
          <Link
            to="/tentang"
            className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
          >
            {j.readme}
          </Link>
          <CreatorCredit
            className="mt-4"
            showChips={false}
            visitLabel={
              VISIT_COUNTER_WORKSPACE
                ? visits !== null
                  ? formatCompact(visits)
                  : visitsDone
                    ? "–"
                    : "..."
                : undefined
            }
            visitTitle={visits !== null ? `${visits.toLocaleString("id-ID")} kunjungan` : undefined}
          />
        </div>
      </section>
    </main>
  );
}
