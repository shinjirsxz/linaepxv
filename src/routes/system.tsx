import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { getLeaderboard } from "../lib/absen-store";
import { requireSameOrigin } from "../lib/absen-guard";

/** Data status asli: kondisi server dan database absen. Tidak ada angka acak. */
export interface SystemStatus {
  platform: string;
  region: string | null;
  runtime: string | null;
  memoryMb: number | null;
  database: { ok: boolean; latencyMs: number | null; members: number; absen: number; bestStreak: number };
}

const CACHE_MS = 5_000;
let cache: { at: number; data: SystemStatus } | null = null;

function host() {
  const e = process.env;
  if (e.VERCEL) return { platform: "Vercel", region: e.VERCEL_REGION ?? null };
  if (e.NETLIFY) return { platform: "Netlify", region: e.AWS_REGION ?? null };
  if (typeof navigator !== "undefined" && navigator.userAgent === "Cloudflare-Workers") {
    return { platform: "Cloudflare", region: null };
  }
  return { platform: "Tidak dikenali", region: null };
}

async function database(): Promise<SystemStatus["database"]> {
  const t0 = Date.now();
  try {
    const rows = await getLeaderboard(1000);
    return {
      ok: true,
      latencyMs: Date.now() - t0,
      members: rows.length,
      absen: rows.reduce((n, r) => n + r.total, 0),
      bestStreak: rows.reduce((n, r) => Math.max(n, r.streak), 0),
    };
  } catch (error) {
    console.error("[status] database gagal:", error);
    return { ok: false, latencyMs: null, members: 0, absen: 0, bestStreak: 0 };
  }
}

export const fetchSystemStatus = createServerFn({ method: "GET" }).handler(
  async (): Promise<SystemStatus> => {
    if (requireSameOrigin(getRequest())) throw new Error("Tidak diizinkan");
    if (cache && Date.now() - cache.at < CACHE_MS) return cache.data;

    let memoryMb: number | null = null;
    try {
      const rss = process.memoryUsage().rss;
      if (rss > 0) memoryMb = Math.round(rss / 1048576);
    } catch {
      /* runtime tanpa info memori */
    }
    const data: SystemStatus = {
      ...host(),
      runtime: process.versions?.node ? `Node ${process.versions.node}` : null,
      memoryMb,
      database: await database(),
    };
    cache = { at: Date.now(), data };
    return data;
  },
);
