import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { getLeaderboard, type LeaderboardEntry } from "./absen-store";
import { requireSameOrigin } from "./absen-guard";
import { LEADERBOARD_ACTIVE_DAYS } from "./site-config";

/**
 * Jalur data untuk halaman web (/leaderboard dan Top 3 di beranda).
 * Jalan di server → SUPABASE_SERVICE_KEY tidak pernah sampai ke browser,
 * dan /api/absen/leaderboard tidak perlu dibuka untuk umum.
 *
 * Hanya menerima request same-origin dari browser + rate limit per IP.
 */

const CACHE_MS = 5_000;

/** Tanggal WIB (YYYY-MM-DD) sekian hari yang lalu. */
const wibDaysAgo = (days: number) =>
  new Date(Date.now() - days * 86_400_000).toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
let cache: { at: number; entries: LeaderboardEntry[] } | null = null;

export const fetchPublicLeaderboard = createServerFn({ method: "GET" }).handler(
  async (): Promise<LeaderboardEntry[]> => {
    const denied = requireSameOrigin(getRequest());
    if (denied) throw new Error("Tidak diizinkan");

    if (cache && Date.now() - cache.at < CACHE_MS) return cache.entries;
    const yesterday = wibDaysAgo(1);
    const active = await getLeaderboard(500, wibDaysAgo(LEADERBOARD_ACTIVE_DAYS));
    // Streak putus kalau kemarin dan hari ini tidak absen.
    const entries = active.map((e) =>
      e.lastDate && e.lastDate >= yesterday ? e : { ...e, streak: 0 },
    );
    cache = { at: Date.now(), entries };
    return entries;
  },
);
