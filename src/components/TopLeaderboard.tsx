import { useEffect, useState, type CSSProperties } from "react";
import { Link } from "@tanstack/react-router";
import { Crown, Trophy } from "lucide-react";

import { fetchPublicLeaderboard } from "../lib/absen-public";
import { RankAvatar, RankName } from "./RankAvatar";
import { WordReveal } from "./WordReveal";

/**
 * Top 3 leaderboard absen untuk halaman beranda.
 * Data dari server function fetchPublicLeaderboard (sama dengan halaman /leaderboard).
 * Kalau gagal memuat, kartu tetap tampil dengan ajakan membuka halaman /leaderboard.
 */

interface Entry {
  rank: number;
  name: string;
  avatarUrl: string | null;
  total: number;
  streak: number;
  lastDate: string | null;
}

const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

// Podium sama persis dengan /leaderboard: balok polos, tampil 2 - 1 - 3
const TIERS = ["var(--muted)", "var(--secondary)", "var(--secondary)"];
const DISPLAY_ORDER = [1, 0, 2];
const BLOCK_HEIGHT = ["h-32", "h-24", "h-[4.5rem]"];
const AVATAR_SIZE = [84, 64, 64];

export function TopLeaderboard() {
  const [all, setAll] = useState<Entry[] | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const load = async () => {
      try {
        const data = await fetchPublicLeaderboard();
        if (!cancelled) {
          setAll(data);
          setFailed(false);
        }
      } catch {
        if (!cancelled) setFailed(true);
      }
    };
    void load();
    // Segarkan berkala supaya yang baru absen langsung muncul tanpa reload
    const id = setInterval(() => {
      if (document.visibilityState === "visible") void load();
    }, 15_000);
    return () => {
      cancelled = true;
      clearInterval(id);
    };
  }, []);

  const top = all ? all.slice(0, 3) : null;
  const today = new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  const doneToday = all ? all.filter((e) => e.lastDate === today) : [];
  const SHOWN_TODAY = 24;

  return (
    <section className="mt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <WordReveal as="h2" className="font-display text-3xl font-bold md:text-4xl">
            Top 3 Absen
          </WordReveal>
          <p className="mt-1 text-sm text-muted-foreground">
            Member paling rajin absen di grup WhatsApp.
          </p>
        </div>
        <Link
          to="/leaderboard"
          className="text-sm font-bold text-foreground underline underline-offset-4 decoration-2 hover:opacity-70"
        >
          Lihat leaderboard
        </Link>
      </div>

      {/* Kartu berisi foto avatar (RankAvatar) — dikecualikan dari animasi
          reveal (reveal-skip) supaya foto tidak ikut teranimasi. */}
      <div className="glass-card reveal-skip p-6 md:p-8">
        {top === null && !failed && (
          <div className="grid animate-pulse grid-cols-3 items-end gap-3" role="status" aria-label="Memuat top 3">
            {[96, 64, 48].map((h, i) => (
              <div key={i} className="flex flex-col items-center gap-2">
                <div className="h-12 w-12 rounded-full bg-secondary" />
                <div className="h-3 w-16 rounded bg-secondary" />
                <div className="w-full rounded-t-xl bg-secondary" style={{ height: h }} />
              </div>
            ))}
          </div>
        )}

        {failed && top === null && (
          <div className="py-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
            <p className="mt-2 font-semibold">Top 3 belum bisa dimuat</p>
            <Link to="/leaderboard" className="btn-ghost mt-3 inline-flex">
              Buka leaderboard
            </Link>
          </div>
        )}

        {top !== null && top.length === 0 && (
          <div className="py-4 text-center">
            <Trophy className="mx-auto h-6 w-6 text-muted-foreground" aria-hidden />
            <p className="mt-2 font-semibold">Belum ada yang absen</p>
            <p className="mt-1 text-sm text-muted-foreground">Jadi yang pertama: ketik .absen di grup.</p>
          </div>
        )}

        {top !== null && top.length > 0 && (
          <div className="grid grid-cols-3 items-end gap-2 sm:gap-4">
            {DISPLAY_ORDER.map((idx) => {
              const e = top[idx];
              if (!e) return <div key={idx} />;
              return (
                <div key={idx} className="flex min-w-0 flex-col items-center text-center">
                  <div className="lb-in flex flex-col items-center" style={cssVars({ "--i": 3 - idx })}>
                    <Crown className={`mb-1 ${idx === 0 ? "h-7 w-7" : "h-0 w-0 opacity-0"}`} aria-hidden />
                    <RankAvatar name={e.name} avatarUrl={e.avatarUrl} size={AVATAR_SIZE[idx]} rank={idx + 1} plain />
                    <p className="mt-3 w-full truncate px-1 text-sm sm:text-lg">
                      <RankName name={e.name} rank={idx + 1} />
                    </p>
                    <p className="text-xs text-muted-foreground">{e.total}x absen</p>
                  </div>
                  <div
                    className={`lb-rise ${BLOCK_HEIGHT[idx]} mt-3 grid w-full place-items-center rounded-t-md border border-border`}
                    style={{ background: TIERS[idx], ...cssVars({ "--i": idx === 0 ? 2 : idx === 1 ? 1 : 0 }) }}
                  >
                    <div className="text-center leading-none">
                      <span className="block font-display text-4xl font-bold text-foreground sm:text-5xl">{idx + 1}</span>
                      <span className="mt-1 block text-xs font-semibold text-muted-foreground">
                        Juara {idx + 1}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            {/* alas podium */}
            <div className="col-span-3 -mt-2 h-1 bg-border" aria-hidden />
          </div>
        )}

        {all !== null && all.length > 0 && (
          <div className="mt-8 border-t border-border pt-6">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-display text-xl font-bold">Sudah absen hari ini</h3>
              <span className="text-sm text-muted-foreground">{doneToday.length} member</span>
            </div>
            {doneToday.length === 0 ? (
              <p className="mt-3 text-sm text-muted-foreground">Belum ada yang absen hari ini. Ketik .absen di grup.</p>
            ) : (
              <ul className="mt-4 flex flex-wrap gap-2">
                {doneToday.slice(0, SHOWN_TODAY).map((e) => (
                  <li
                    key={`${e.rank}-${e.name}`}
                    className="flex max-w-full items-center gap-2 rounded-full border border-border bg-background py-1 pl-1 pr-3 text-sm"
                  >
                    <RankAvatar name={e.name} avatarUrl={e.avatarUrl} size={28} rank={e.rank} plain />
                    <span className="min-w-0 truncate">
                      <RankName name={e.name} rank={e.rank} />
                    </span>
                  </li>
                ))}
                {doneToday.length > SHOWN_TODAY && (
                  <li className="flex items-center px-2 text-sm text-muted-foreground">
                    +{doneToday.length - SHOWN_TODAY} lainnya
                  </li>
                )}
              </ul>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
