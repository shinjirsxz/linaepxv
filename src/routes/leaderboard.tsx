import { createFileRoute } from "@tanstack/react-router";
import {
  memo,
  useCallback,
  useDeferredValue,
  useEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { CalendarCheck, ChevronDown, Crown, Search, Trophy, Users } from "lucide-react";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

import { fetchPublicLeaderboard } from "../lib/absen-public";
import { RankAvatar, RankName } from "../components/RankAvatar";
import { usePauseOffscreen } from "../hooks/use-pause-offscreen";
import { WordReveal } from "../components/WordReveal";

export const Route = createFileRoute("/leaderboard")({
  head: () =>
    seo({
      title: "Leaderboard Absen",
      description:
        "Peringkat member Five Fail paling rajin absen di grup WhatsApp, lengkap dengan streak dan total kehadiran.",
      path: "/leaderboard",
      jsonLd: graph(
        webPageLd("CollectionPage", { name: "Leaderboard Absen", description: "Peringkat member Five Fail paling rajin absen di grup WhatsApp, lengkap dengan streak dan total kehadiran.", path: "/leaderboard" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Leaderboard Absen", path: "/leaderboard" }]),
      ),
    }),
  component: LeaderboardPage,
});

interface Entry {
  rank: number;
  name: string;
  avatarUrl: string | null;
  total: number;
  streak: number;
  lastDate: string | null;
}
type Ranked = Entry & { r: number; value: number };
type Mode = "total" | "streak" | "today";

const REFRESH_MS = 10_000;
const TOP_N = 10;

const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

/* ── Urutan: tiap tab punya cara mengurutkan sendiri ── */
const MODES: Record<Mode, { label: string; unit: (e: Entry) => string; suffix: string; empty: string }> = {
  total: { label: "Paling rajin", unit: (e) => `${e.total}x absen`, suffix: "x absen", empty: "Belum ada yang absen." },
  streak: { label: "Streak terlama", unit: (e) => `${e.streak} hari`, suffix: "hari", empty: "Belum ada streak berjalan." },
  today: { label: "Hari ini", unit: (e) => `${e.total}x absen`, suffix: "x absen", empty: "Belum ada yang absen hari ini." },
};

/**
 * Peringkat SELALU berurutan 1, 2, 3, ... (tidak ada nomor kembar).
 * Kalau nilainya sama, urutan dari server dipertahankan (sort JS stabil):
 * yang terakhir absen paling baru lebih dulu, lalu yang lebih dulu mencapai nilai itu.
 */
function rankList(entries: Entry[], mode: Mode, today: string): Ranked[] {
  let list = entries.slice();
  if (mode === "streak") list = list.filter((e) => e.streak > 0).sort((a, b) => b.streak - a.streak || b.total - a.total);
  if (mode === "today") list = list.filter((e) => e.lastDate === today).sort((a, b) => b.total - a.total);
  if (mode === "total") list.sort((a, b) => b.total - a.total);
  return list.map((e, i) => ({ ...e, r: i + 1, value: mode === "streak" ? e.streak : e.total }));
}

/* Balok podium: polos (bukan emas/perak/perunggu lagi); border & nama juara 1-3 lihat rank-colors.ts */
const TIERS = ["#171718", "#121213", "#121213"];

const todayWIB = () => new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
const formatDate = (d: string | null) =>
  d
    ? new Date(`${d}T00:00:00+07:00`).toLocaleDateString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        timeZone: "Asia/Jakarta",
      })
    : "-";

/* Podium: tampil 2 - 1 - 3, juara 1 di tengah dan paling tinggi */
const DISPLAY_ORDER = [1, 0, 2];
const BLOCK_HEIGHT = ["h-32", "h-24", "h-[4.5rem]"];
const AVATAR_SIZE = [84, 64, 64];

const Podium = memo(function Podium({ entries, mode }: { entries: Ranked[]; mode: Mode }) {
  return (
    <section aria-label="Tiga peringkat teratas" className="grid grid-cols-3 items-end gap-2 sm:gap-4">
      {DISPLAY_ORDER.map((idx) => {
        const e = entries[idx];
        if (!e) return <div key={idx} />;
        return (
          <div key={idx} className="flex min-w-0 flex-col items-center text-center">
            <div className="lb-in flex flex-col items-center" style={cssVars({ "--i": 3 - idx })}>
              <Crown className={`mb-1 ${idx === 0 ? "h-7 w-7" : "h-0 w-0 opacity-0"}`} aria-hidden />
              <RankAvatar name={e.name} avatarUrl={e.avatarUrl} size={AVATAR_SIZE[idx]} rank={e.r} plain />
              <p className="mt-3 w-full truncate px-1 text-sm sm:text-lg">
                <RankName name={e.name} rank={e.r} />
              </p>
              <p className="text-xs text-muted-foreground">{MODES[mode].unit(e)}</p>
            </div>
            <div
              className={`lb-rise ${BLOCK_HEIGHT[idx]} mt-3 grid w-full place-items-center rounded-t-md border border-border`}
              style={{ background: TIERS[idx], ...cssVars({ "--i": idx === 0 ? 2 : idx === 1 ? 1 : 0 }) }}
            >
              <div className="text-center leading-none">
                <span className="block font-display text-4xl font-bold text-foreground sm:text-5xl">{e.r}</span>
                <span className="mt-1 block text-xs font-semibold text-muted-foreground">
                  Juara {e.r}
                </span>
              </div>
            </div>
          </div>
        );
      })}
      {/* alas podium */}
      <div className="col-span-3 -mt-2 h-1 bg-border" aria-hidden />
    </section>
  );
});

const RankRow = memo(function RankRow({
  e,
  max,
  mode,
  today,
  i,
}: {
  e: Ranked;
  max: number;
  mode: Mode;
  today: string;
  i: number;
}) {
  const top3 = e.r <= 3;
  const ref = usePauseOffscreen<HTMLLIElement>();
  const pct = Math.max(4, Math.round((e.value / max) * 100));
  const doneNow = e.lastDate === today;
  return (
    <li
      ref={ref}
      className="lb-in rk-row-flat overflow-hidden"
      style={cssVars({ "--i": Math.min(i, 12) })}
    >
      <div className="flex items-center gap-3 px-3 py-3 sm:px-4">
        <span
          className={`grid h-9 min-w-9 shrink-0 place-items-center rounded-full px-1 font-display text-sm font-bold ${top3 ? "bg-card text-primary" : "text-muted-foreground"}`}
          aria-label={`Peringkat ${e.r}`}
        >
          {e.r}
        </span>
        <RankAvatar name={e.name} avatarUrl={e.avatarUrl} size={44} rank={e.r} plain />
        <div className="min-w-0 flex-1">
          <p className="truncate text-[15px]">
            <RankName name={e.name} rank={e.r} />
          </p>
          <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
            {doneNow && <span className="h-1.5 w-1.5 rounded-full bg-brand" aria-hidden />}
            {doneNow ? "Sudah absen hari ini" : `Terakhir ${formatDate(e.lastDate)}`}
          </p>
        </div>
        <p className="shrink-0 text-right leading-tight">
          <span className="font-display text-xl font-bold">{e.value}</span>
          <span className="block text-[11px] text-muted-foreground">{MODES[mode].suffix}</span>
        </p>
      </div>
      <div className="h-1 bg-secondary" aria-hidden>
        <div
          className="lb-bar h-full bg-brand"
          style={{ width: `${pct}%`, ...cssVars({ "--i": Math.min(i, 12) }) }}
        />
      </div>
    </li>
  );
});

function Stat({ icon, value, label }: { icon: ReactNode; value: number; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1 px-2 py-4 text-center">
      <span className="grid h-9 w-9 place-items-center rounded-full border border-border text-foreground">{icon}</span>
      <span className="font-display text-2xl font-bold leading-none">{value.toLocaleString("id-ID")}</span>
      <span className="text-xs text-muted-foreground">{label}</span>
    </div>
  );
}

function Skeleton() {
  return (
    <div className="mt-8 animate-pulse" role="status" aria-label="Memuat leaderboard">
      <div className="grid grid-cols-3 items-end gap-3">
        {[128, 96, 72].map((h, i) => (
          <div key={i} className="flex flex-col items-center gap-2">
            <div className="h-14 w-14 rounded-full bg-secondary" />
            <div className="h-3 w-16 rounded bg-secondary" />
            <div className="w-full rounded-t-2xl bg-secondary" style={{ height: h }} />
          </div>
        ))}
      </div>
      <div className="mt-8 space-y-2">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-xl bg-secondary" />
        ))}
      </div>
    </div>
  );
}

function LeaderboardPage() {
  const [entries, setEntries] = useState<Entry[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [updatedAt, setUpdatedAt] = useState<Date | null>(null);
  const [mode, setMode] = useState<Mode>("total");
  const [showAll, setShowAll] = useState(false);
  const [query, setQuery] = useState("");
  // Tanda tangan data terakhir: kalau data dari server sama persis, JANGAN ganti state
  // supaya 50 baris tidak dirender ulang tiap 10 detik (penyebab tersendat saat scroll).
  const lastSig = useRef("");

  const load = useCallback(async () => {
    try {
      const data = await fetchPublicLeaderboard();
      const sig = JSON.stringify(data);
      if (sig !== lastSig.current) {
        lastSig.current = sig;
        setEntries(data);
      }
      setUpdatedAt(new Date());
      setError(null);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Gagal memuat");
    }
  }, []);

  useEffect(() => {
    void load();
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, REFRESH_MS);
    return () => clearInterval(id);
  }, [load]);

  const today = todayWIB();
  const ranked = useMemo(() => (entries ? rankList(entries, mode, today) : []), [entries, mode, today]);
  const top = ranked.slice(0, TOP_N);
  const rest = ranked.slice(TOP_N);
  const max = Math.max(...ranked.map((e) => e.value), 1);
  const sumTotal = entries ? entries.reduce((a, e) => a + e.total, 0) : 0;
  const doneToday = entries ? entries.filter((e) => e.lastDate === today).length : 0;

  const deferredQuery = useDeferredValue(query);
  const q = deferredQuery.trim().toLowerCase();
  const found = useMemo(() => (q ? ranked.filter((e) => e.name.toLowerCase().includes(q)) : []), [ranked, q]);

  return (
    <main className="mx-auto max-w-3xl px-4 py-12">
      <header
        className="-mx-4 rounded-none px-4 pb-8 sm:mx-0 sm:rounded-2xl sm:px-6"
        style={{
          backgroundImage:
            "linear-gradient(var(--grid-line) 1px, transparent 1px), linear-gradient(90deg, var(--grid-line) 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      >
        <div className="flex items-center gap-3 pt-2">
          <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border bg-card text-primary">
            <Trophy className="h-5 w-5" aria-hidden />
          </span>
          <WordReveal as="h1" className="font-display text-3xl font-bold tracking-tight md:text-4xl">
            Leaderboard Absen
          </WordReveal>
        </div>
        <p className="mt-3 text-muted-foreground">
          Ketik <code className="rounded-md border border-border bg-background px-1.5 py-0.5 font-mono text-sm font-semibold text-foreground">.absen</code>{" "}
          di grup WhatsApp. Peringkat di sini ikut berubah otomatis.
        </p>
      </header>

      {error && entries && (
        <p role="status" className="mt-4 text-sm text-muted-foreground">
          Gagal menyegarkan data, mencoba lagi otomatis.
        </p>
      )}

      {entries === null && !error && <Skeleton />}

      {entries === null && error && (
        <div className="glass-card mt-8 p-6 text-center">
          <p className="font-semibold">Leaderboard belum bisa dimuat</p>
          <p className="mt-1 break-words text-sm text-muted-foreground">{error}</p>
          <button onClick={() => void load()} className="btn-primary mt-4">
            Coba lagi
          </button>
        </div>
      )}

      {entries && entries.length === 0 && (
        <div className="glass-card mt-8 p-8 text-center">
          <p className="text-lg font-semibold">Belum ada yang absen</p>
          <p className="mt-1 text-sm text-muted-foreground">Jadi yang pertama: ketik .absen di grup.</p>
        </div>
      )}

      {entries && entries.length > 0 && (
        <>
          <div className="glass-card mt-2 grid grid-cols-3 divide-x divide-border">
            <Stat icon={<Users className="h-4 w-4" aria-hidden />} value={entries.length} label="Member" />
            <Stat icon={<Trophy className="h-4 w-4" aria-hidden />} value={sumTotal} label="Total absen" />
            <Stat icon={<CalendarCheck className="h-4 w-4" aria-hidden />} value={doneToday} label="Absen hari ini" />
          </div>

          <div
            role="tablist"
            aria-label="Urutan leaderboard"
            className="mt-6 flex gap-1 overflow-x-auto rounded-xl border border-border bg-secondary p-1"
          >
            {(Object.keys(MODES) as Mode[]).map((k) => {
              const active = k === mode;
              return (
                <button
                  key={k}
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setMode(k);
                    setShowAll(false);
                  }}
                  className={`flex-1 shrink-0 whitespace-nowrap rounded-lg border px-3 py-2 text-sm font-semibold transition-colors ${active ? "border-border bg-card text-foreground shadow-sm" : "border-transparent text-muted-foreground hover:text-foreground"}`}
                >
                  {MODES[k].label}
                </button>
              );
            })}
          </div>

          {ranked.length === 0 ? (
            <div className="glass-card mt-6 p-8 text-center">
              <p className="font-semibold">{MODES[mode].empty}</p>
              <p className="mt-1 text-sm text-muted-foreground">Ketik .absen di grup untuk masuk ke daftar.</p>
            </div>
          ) : (
            // key={mode}: animasi masuk diputar ulang tiap ganti tab
            <div key={mode}>
              <div className="mt-8">
                <Podium entries={ranked} mode={mode} />
              </div>

              <div className="relative mt-8">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
                  aria-hidden
                />
                <input
                  type="search"
                  value={query}
                  onChange={(ev) => setQuery(ev.target.value)}
                  placeholder="Cari nama member..."
                  aria-label="Cari nama member"
                  className="w-full rounded-xl border border-border bg-background py-2.5 pl-9 pr-3 text-sm outline-none transition-colors focus:border-foreground"
                />
              </div>

              {q ? (
                <>
                  <h2 className="mt-8 font-display text-xl font-bold">Hasil pencarian ({found.length})</h2>
                  {found.length === 0 ? (
                    <p className="mt-3 text-sm text-muted-foreground">Tidak ada member dengan nama itu.</p>
                  ) : (
                    <ol className="mt-3 space-y-2">
                      {found.map((e, i) => (
                        <RankRow key={`${e.r}-${e.name}`} e={e} max={max} mode={mode} today={today} i={i} />
                      ))}
                    </ol>
                  )}
                </>
              ) : (
                <>
                  <h2 className="mt-8 font-display text-xl font-bold">Top {Math.min(TOP_N, ranked.length)}</h2>
                  <ol className="mt-3 space-y-2">
                    {top.map((e, i) => (
                      <RankRow key={`${e.r}-${e.name}`} e={e} max={max} mode={mode} today={today} i={i} />
                    ))}
                  </ol>

                  {rest.length > 0 && (
                    <>
                      <h2 className="mt-8 font-display text-xl font-bold">Peringkat lainnya</h2>
                      {showAll && (
                        <ol className="mt-3 space-y-2">
                          {rest.map((e, i) => (
                            <RankRow key={`${e.r}-${e.name}`} e={e} max={max} mode={mode} today={today} i={i} />
                          ))}
                        </ol>
                      )}
                      <button
                        onClick={() => setShowAll((v) => !v)}
                        className="btn-ghost mt-3 w-full"
                        aria-expanded={showAll}
                      >
                        {showAll ? "Sembunyikan" : `Tampilkan ${rest.length} lainnya`}
                        <ChevronDown className={`h-4 w-4 transition-transform ${showAll ? "rotate-180" : ""}`} aria-hidden />
                      </button>
                    </>
                  )}
                </>
              )}
            </div>
          )}
        </>
      )}

      {updatedAt && (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          Diperbarui otomatis tiap {REFRESH_MS / 1000} detik · terakhir{" "}
          {updatedAt.toLocaleTimeString("id-ID", { timeZone: "Asia/Jakarta" })} WIB
        </p>
      )}
    </main>
  );
        }
    
