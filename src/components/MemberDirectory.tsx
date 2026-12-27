import { useEffect, useMemo, useRef, useState } from "react";
import { ExternalLink, Loader2, Search, ShieldCheck, Users, X } from "lucide-react";

import { fetchPublicLeaderboard } from "../lib/absen-public";
import { detectCnTag } from "../lib/cn-check";
import { useI18n } from "../lib/i18n";
import { cleanName } from "../lib/rank-colors";
import type { TikTokProfile } from "../lib/tiktok";
import { lookupTikTokProfile, type TikTokLookupResult } from "../lib/tiktok-lookup";
import { RankAvatar } from "./RankAvatar";

/**
 * Direktori "Anggota FIVEFAIL" di halaman beranda.
 *
 * DUA sumber data, karena repo TIDAK punya daftar username TikTok member
 * yang tersimpan:
 *
 * 1. Daftar anggota (roster): leaderboard absen (Supabase `absen_users`
 *    lewat server function fetchPublicLeaderboard). Field yang tersedia
 *    hanya: nama (nama WhatsApp — BUKAN @username TikTok), foto avatar,
 *    total absen, streak, dan tanggal terakhir absen. TIDAK ada
 *    @username TikTok, bio, atau followers di dataset ini, jadi kartu
 *    + popup anggota absen hanya menampilkan field yang memang ada
 *    (tanpa mengarang data). Anggota = nama yang terdeteksi memakai tag
 *    marga (𝟓𝐅, 火, 𝐅𝐢𝐯𝐞𝐅𝐚𝐢𝐥, 5F, FiveFail) menurut logika yang sama
 *    dengan syarat CN di seleksi (lib/cn-check.ts).
 *
 * 2. Lookup TikTok live: pengunjung mengetik @username di kolom search
 *    lalu tekan Enter — profil TikTok diambil langsung (server-side,
 *    lewat server function lookupTikTokProfile di lib/tiktok-lookup.ts)
 *    dan ditampilkan sebagai kartu "Hasil TikTok" lengkap dengan
 *    @username, nickname, foto, bio, followers, dan penanda member
 *    (detectCnTag pada nickname). Klik kartu → popup profil TikTok
 *    lengkap. Daftar lengkap member dengan data TikTok TIDAK bisa
 *    dibangun tanpa sumber username (mis. kolom `tiktok_username` di
 *    `absen_users` atau tabel member) — itu pekerjaan susulan bila
 *    datanya sudah ada.
 *
 * Angka "574 kreator terdaftar" adalah angka contoh dari user yang
 * ditampilkan sebagai label total; jumlah anggota yang benar-benar
 * tampil dari data ditulis terpisah ("Menampilkan X dari Y anggota").
 */

interface Member {
  rank: number;
  name: string;
  avatarUrl: string | null;
  total: number;
  streak: number;
  lastDate: string | null;
  tag: string;
}

type Selected =
  | { kind: "absen"; member: Member }
  | { kind: "tiktok"; result: TikTokLookupResult };

type LookupState =
  | { state: "idle" }
  | { state: "loading" }
  | { state: "done"; result: TikTokLookupResult }
  | { state: "error"; message: string };

function formatLastDate(lastDate: string | null, lang: string): string {
  if (!lastDate) return "—";
  // lastDate adalah tanggal WIB (YYYY-MM-DD) — parse per komponen supaya
  // tidak bergeser satu hari di zona waktu browser yang berbeda.
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(lastDate);
  if (!m) return lastDate;
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(d.getTime())) return lastDate;
  return d.toLocaleDateString(lang === "id" ? "id-ID" : "en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}

function formatNum(n?: number): string {
  if (n == null) return "—";
  if (n >= 1_000_000_000) return `${(n / 1_000_000_000).toFixed(1)}B`;
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}

/** Foto avatar TikTok — kalau CDN TikTok memblokir gambar, ganti tile inisial. */
function TikTokAvatar({ profile, size }: { profile: TikTokProfile; size: number }) {
  const [broken, setBroken] = useState(false);
  if (!profile.avatarUrl || broken) {
    return (
      <span
        aria-hidden
        className="grid shrink-0 place-items-center rounded-2xl bg-secondary font-display font-bold"
        style={{ width: size, height: size, fontSize: size * 0.4 }}
      >
        {(profile.nickname || "?").charAt(0).toUpperCase()}
      </span>
    );
  }
  return (
    <img
      src={profile.avatarUrl}
      alt={profile.nickname}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="shrink-0 rounded-2xl object-cover"
      style={{ width: size, height: size }}
    />
  );
}

function loadMembers(entries: Awaited<ReturnType<typeof fetchPublicLeaderboard>>): Member[] {
  const members: Member[] = [];
  for (const e of entries) {
    const name = cleanName(e.name);
    const check = detectCnTag(name);
    if (!check.valid) continue;
    members.push({
      rank: e.rank,
      name,
      avatarUrl: e.avatarUrl,
      total: e.total,
      streak: e.streak,
      lastDate: e.lastDate,
      tag: check.matched ?? "",
    });
  }
  return members;
}

export function MemberDirectory() {
  const { t, lang } = useI18n();
  const [all, setAll] = useState<Member[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [lookup, setLookup] = useState<LookupState>({ state: "idle" });
  const [selected, setSelected] = useState<Selected | null>(null);
  const lookupSeq = useRef(0);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const entries = await fetchPublicLeaderboard();
        if (cancelled) return;
        setAll(loadMembers(entries));
        setFailed(false);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const q = query.trim().toLowerCase();
  const shown = useMemo(() => {
    if (!all) return [];
    if (!q) return all;
    return all.filter(
      (m) => m.name.toLowerCase().includes(q) || m.tag.toLowerCase().includes(q),
    );
  }, [all, q]);

  // Lookup TikTok live (server-side) untuk @username yang diketik.
  // Hanya jalan saat form di-submit (Enter / tombol), bukan tiap
  // ketikan — supaya scraper tidak dihantam berulang kali.
  const runLookup = async (raw: string) => {
    const username = raw.trim().replace(/^@/, "");
    if (!/^[a-zA-Z0-9._]{2,24}$/.test(username)) {
      setLookup({ state: "error", message: t.members.lookupInvalid });
      return;
    }
    const seq = ++lookupSeq.current;
    setLookup({ state: "loading" });
    try {
      const result = await lookupTikTokProfile({ data: { username } });
      if (lookupSeq.current !== seq) return;
      setLookup({ state: "done", result });
    } catch (err) {
      if (lookupSeq.current !== seq) return;
      setLookup({
        state: "error",
        message: err instanceof Error ? err.message : t.tiktok.searchFail,
      });
    }
  };

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = query.trim();
    if (!raw) {
      setLookup({ state: "idle" });
      return;
    }
    void runLookup(raw);
  };

  const onQueryChange = (v: string) => {
    setQuery(v);
    // Hasil lookup lama tidak lagi cocok dengan query baru.
    if (lookup.state !== "idle") setLookup({ state: "idle" });
  };

  // Popup: tutup dengan Esc + kunci scroll halaman selama popup terbuka.
  useEffect(() => {
    if (!selected) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelected(null);
    };
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [selected]);

  const retry = () => {
    setFailed(false);
    setAll(null);
    void (async () => {
      try {
        const entries = await fetchPublicLeaderboard();
        setAll(loadMembers(entries));
      } catch {
        setFailed(true);
      }
    })();
  };

  const lookupProfile: TikTokProfile | null =
    lookup.state === "done" ? lookup.result.profile : null;

  return (
    <section className="mt-20" aria-label={t.members.title}>
      <div className="section-head">
        <span className="section-kicker">{t.members.title}</span>
        <h2 className="font-display text-3xl font-bold md:text-4xl">{t.members.total}</h2>
        <p>{t.members.desc}</p>
      </div>

      {/* Search username TikTok — memfilter daftar secara live + lookup profil TikTok saat di-submit */}
      <form
        onSubmit={onSubmit}
        className="mx-auto flex max-w-md items-center gap-2 rounded-xl border border-border bg-card px-3 py-2"
      >
        <Search className="h-4 w-4 shrink-0 text-muted-foreground" aria-hidden />
        <label htmlFor="member-search" className="sr-only">
          {t.members.searchLabel}
        </label>
        <input
          id="member-search"
          type="search"
          value={query}
          onChange={(e) => onQueryChange(e.target.value)}
          placeholder={t.members.searchPlaceholder}
          className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-muted-foreground"
        />
        <button type="submit" disabled={lookup.state === "loading"} className="btn-primary shrink-0 text-xs">
          {lookup.state === "loading" ? (
            <Loader2 className="h-4 w-4 animate-spin" aria-hidden />
          ) : (
            t.members.lookupButton
          )}
        </button>
      </form>
      <p className="mx-auto mt-2 max-w-md text-center text-xs text-muted-foreground">
        {t.members.lookupHint}
      </p>

      {lookup.state === "loading" && (
        <p className="mt-4 text-center text-sm text-muted-foreground">
          <Loader2 className="mr-2 inline h-4 w-4 animate-spin" aria-hidden />
          {t.members.lookupSearching}
        </p>
      )}

      {lookup.state === "error" && (
        <p className="mt-4 text-center font-mono text-sm text-destructive">{lookup.message}</p>
      )}

      {/* Kartu hasil lookup TikTok live — klik untuk popup profil lengkap */}
      {lookup.state === "done" && lookupProfile && (
        <div className="relative mx-auto mt-6 w-full max-w-2xl">
          <p className="mb-2 text-center text-xs font-bold tracking-widest text-muted-foreground uppercase">
            {t.members.lookupResult}
          </p>
          <button
            type="button"
            onClick={() => setSelected({ kind: "tiktok", result: lookup.result })}
            className="glass-card glass-card-hover flex w-full items-center gap-4 p-4 text-left"
          >
            {lookupProfile.avatarUrl ? (
              <TikTokAvatar profile={lookupProfile} size={64} />
            ) : (
              <span className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl bg-secondary font-display text-xl font-bold">
                {(lookupProfile.nickname || "?").charAt(0).toUpperCase()}
              </span>
            )}
            <span className="min-w-0 flex-1">
              <span className="block truncate font-bold">{lookupProfile.nickname}</span>
              <span className="block truncate font-mono text-xs text-muted-foreground">
                @{lookupProfile.username}
              </span>
              {lookupProfile.bio && (
                <span className="mt-1 line-clamp-2 block text-sm text-muted-foreground">
                  {lookupProfile.bio}
                </span>
              )}
              <span className="mt-1.5 flex flex-wrap items-center gap-2">
                <span
                  className="rounded-full px-2 py-0.5 font-mono text-[10px] font-bold"
                  style={{
                    background: lookup.result.cn.valid
                      ? "var(--color-accent)"
                      : "var(--color-muted)",
                    color: lookup.result.cn.valid
                      ? "var(--color-accent-foreground)"
                      : "var(--color-muted-foreground)",
                  }}
                >
                  {lookup.result.cn.valid ? t.tiktok.member : t.tiktok.notMember}
                </span>
                <span className="text-xs text-muted-foreground">
                  {formatNum(lookupProfile.followerCount)} {t.tiktok.followers}
                </span>
              </span>
            </span>
          </button>
          <button
            type="button"
            onClick={() => setLookup({ state: "idle" })}
            aria-label={t.members.close}
            className="absolute top-8 right-2 grid h-7 w-7 place-items-center rounded-full border border-border bg-card hover:bg-secondary"
          >
            <X className="h-3.5 w-3.5" aria-hidden />
          </button>
        </div>
      )}

      <p className="mt-4 text-center text-sm text-muted-foreground">
        {all === null && !failed
          ? t.members.loading
          : t.members.showing
              .replace("{shown}", String(shown.length))
              .replace("{total}", String(all?.length ?? 0))}
      </p>

      {all === null && !failed && (
        <div className="mt-6 grid animate-pulse grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" role="status" aria-label={t.members.loading}>
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="glass-card flex flex-col items-center gap-2 p-4">
              <div className="h-16 w-16 rounded-full bg-secondary" />
              <div className="h-3 w-24 rounded bg-secondary" />
              <div className="h-3 w-16 rounded bg-secondary" />
            </div>
          ))}
        </div>
      )}

      {failed && all === null && (
        <div className="mt-6 py-4 text-center">
          <Users className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
          <p className="mt-2 font-semibold">{t.members.loadFail}</p>
          <button type="button" onClick={retry} className="btn-ghost mt-3">
            {t.members.retry}
          </button>
        </div>
      )}

      {all !== null && all.length === 0 && (
        <div className="mt-6 py-4 text-center">
          <Users className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
          <p className="mt-2 font-semibold">{t.members.empty}</p>
          <p className="mt-1 text-sm text-muted-foreground">{t.members.emptyDesc}</p>
        </div>
      )}

      {all !== null && all.length > 0 && shown.length === 0 && (
        <div className="mt-6 py-4 text-center">
          <Search className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
          <p className="mt-2 font-semibold">{t.members.noResults}</p>
        </div>
      )}

      {shown.length > 0 && (
        <ul className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {shown.map((m) => (
            <li key={`${m.rank}-${m.name}`}>
              <button
                type="button"
                onClick={() => setSelected({ kind: "absen", member: m })}
                className="glass-card glass-card-hover flex w-full flex-col items-center gap-2 p-4 text-center"
                aria-label={m.name}
              >
                <RankAvatar name={m.name} avatarUrl={m.avatarUrl} size={64} rank={m.rank} plain />
                <span className="w-full truncate text-sm font-bold">{m.name}</span>
                <span className="rounded-full border border-border bg-secondary/50 px-2 py-0.5 font-mono text-[11px] font-bold">
                  {m.tag}
                </span>
                <span className="text-xs text-muted-foreground">
                  {t.members.absenCount.replace("{n}", String(m.total))}
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}

      {/* Popup detail — hanya tampil saat kartu diklik */}
      {selected && (
        <div
          className="fixed inset-0 z-50 grid place-items-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={selected.kind === "absen" ? selected.member.name : selected.result.profile.nickname}
        >
          <button
            type="button"
            aria-label={t.members.close}
            onClick={() => setSelected(null)}
            className="absolute inset-0 cursor-default bg-black/70"
          />
          {selected.kind === "absen" ? (
            <div className="glass-card relative w-full max-w-sm p-6 text-center">
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t.members.close}
                className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full border border-border bg-card hover:bg-secondary"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
              <div className="flex justify-center">
                <RankAvatar
                  name={selected.member.name}
                  avatarUrl={selected.member.avatarUrl}
                  size={96}
                  rank={selected.member.rank}
                  plain
                />
              </div>
              <h3 className="mt-4 truncate text-xl font-bold">{selected.member.name}</h3>
              <p className="mt-1">
                <span className="rounded-full border border-border bg-secondary/50 px-2.5 py-0.5 font-mono text-xs font-bold">
                  {selected.member.tag}
                </span>
              </p>
              <dl className="mt-5 grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.members.rank}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">#{selected.member.rank}</dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.members.totalAbsen}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">{selected.member.total}x</dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.members.streak}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">{selected.member.streak}</dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.members.lastAbsen}</dt>
                  <dd className="mt-0.5 text-sm font-bold">{formatLastDate(selected.member.lastDate, lang)}</dd>
                </div>
              </dl>
            </div>
          ) : (
            <div className="glass-card relative w-full max-w-sm p-6 text-center">
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label={t.members.close}
                className="absolute top-3 right-3 grid h-8 w-8 place-items-center rounded-full border border-border bg-card hover:bg-secondary"
              >
                <X className="h-4 w-4" aria-hidden />
              </button>
              <div className="flex justify-center">
                <TikTokAvatar profile={selected.result.profile} size={96} />
              </div>
              <h3 className="mt-4 truncate text-xl font-bold">{selected.result.profile.nickname}</h3>
              <p className="mt-1">
                <a
                  href={`https://www.tiktok.com/@${selected.result.profile.username}`}
                  target="_blank"
                  rel="noopener"
                  className="font-mono text-sm opacity-80 hover:underline"
                >
                  @{selected.result.profile.username}
                  <ExternalLink className="ml-1 inline h-3.5 w-3.5" aria-hidden />
                </a>
              </p>
              <p className="mt-2">
                <span
                  className="inline-flex items-center gap-2 rounded-full px-3 py-1 font-mono text-[11px] font-bold"
                  style={{
                    background: selected.result.cn.valid
                      ? "color-mix(in oklab, var(--color-accent) 85%, transparent)"
                      : "var(--color-muted)",
                    color: selected.result.cn.valid
                      ? "var(--color-accent-foreground)"
                      : "var(--color-muted-foreground)",
                  }}
                  title={
                    selected.result.cn.valid ? t.tiktok.memberDesc : t.tiktok.notMemberDesc
                  }
                >
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{
                      background: selected.result.cn.valid
                        ? "var(--color-accent-foreground)"
                        : "var(--color-muted-foreground)",
                    }}
                  />
                  {selected.result.cn.valid ? t.tiktok.member : t.tiktok.notMember}
                </span>
                {selected.result.profile.verified && (
                  <span className="ml-2 inline-flex items-center gap-1 text-xs font-bold">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden />
                    {t.admin.verified}
                  </span>
                )}
              </p>
              {selected.result.profile.bio && (
                <p className="mt-3 text-left text-sm whitespace-pre-line text-muted-foreground">
                  <span className="mb-0.5 block text-xs font-bold text-foreground">
                    {t.members.bio}
                  </span>
                  {selected.result.profile.bio}
                </p>
              )}
              <dl className="mt-5 grid grid-cols-2 gap-3 text-left">
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.tiktok.followers}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">
                    {formatNum(selected.result.profile.followerCount)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.tiktok.following}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">
                    {formatNum(selected.result.profile.followingCount)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.tiktok.likes}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">
                    {formatNum(selected.result.profile.heartCount)}
                  </dd>
                </div>
                <div className="rounded-xl border border-border bg-secondary/50 p-3">
                  <dt className="text-xs text-muted-foreground">{t.tiktok.videosLabel}</dt>
                  <dd className="mt-0.5 font-display text-lg font-bold">
                    {formatNum(selected.result.profile.videoCount)}
                  </dd>
                </div>
              </dl>
              <a
                href={`https://www.tiktok.com/@${selected.result.profile.username}`}
                target="_blank"
                rel="noopener"
                className="btn-primary mt-5 flex w-full items-center justify-center gap-2"
              >
                {t.members.openProfile}
                <ExternalLink className="h-4 w-4" aria-hidden />
              </a>
            </div>
          )}
        </div>
      )}
    </section>
  );
}
