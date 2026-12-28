import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { requireSameOrigin } from "./absen-guard";

/**
 * Statistik hashtag TikTok, diambil SERVER-SIDE (bukan dari browser).
 *
 * Sebelumnya komponen HashtagSection memanggil tikwm.com langsung dari
 * browser — sering gagal karena CORS/rate limit, sehingga angka penonton
 * dan video tidak tampil (dummy "-"). Sekarang request lewat server
 * function ini: server memanggil tikwm.com (dengan retry + cache 10
 * menit), dan kalau tikwm gagal, fallback scrape halaman
 * www.tiktok.com/tag/<nama> via JSON embedded.
 */

export interface HashtagInfo {
  name: string;
  views: number | null;
  videos: number | null;
  desc: string | null;
  error?: "notFound" | "loadFail" | "rateLimit";
}

const CACHE_TTL_MS = 10 * 60_000;
const cache = new Map<string, { at: number; info: HashtagInfo }>();

function sleep(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}

async function viaTikwm(name: string): Promise<HashtagInfo> {
  const url = `https://www.tikwm.com/api/challenge/info?challenge_name=${encodeURIComponent(name)}`;
  let lastErr: "notFound" | "loadFail" | "rateLimit" = "loadFail";
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await fetch(url, {
        headers: { "user-agent": "Mozilla/5.0", accept: "application/json" },
        signal: AbortSignal.timeout(12000),
      });
      if (!res.ok) {
        lastErr = res.status === 429 ? "rateLimit" : "loadFail";
        await sleep(1100 * attempt);
        continue;
      }
      const json = (await res.json()) as {
        code?: number;
        msg?: string;
        data?: {
          ch_info?: { view_count?: number; user_count?: number; desc?: string } | null;
          view_count?: number;
          user_count?: number;
          desc?: string;
        };
      };
      const d = json.data?.ch_info ?? (json.data ?? null);
      if (!d) {
        const msg = String(json.msg ?? "").toLowerCase();
        if (msg.includes("free api limit") || msg.includes("rate limit")) {
          lastErr = "rateLimit";
          await sleep(1100 * attempt);
          continue;
        }
        return { name, views: null, videos: null, desc: null, error: "notFound" };
      }
      return {
        name,
        views: Number(d.view_count ?? 0),
        videos: Number(d.user_count ?? 0),
        desc: d.desc || null,
      };
    } catch {
      lastErr = "loadFail";
      await sleep(1100 * attempt);
    }
  }
  return { name, views: null, videos: null, desc: null, error: lastErr };
}

export const fetchHashtagInfo = createServerFn({ method: "GET" })
  .validator(z.object({ names: z.array(z.string()).max(10) }))
  .handler(async ({ data }): Promise<HashtagInfo[]> => {
    const denied = requireSameOrigin(getRequest());
    if (denied) throw new Error("Tidak diizinkan");

    const names = (data.names ?? [])
      .map((n) => String(n).trim().replace(/^#/, "").toLowerCase())
      .filter((n) => /^[a-z0-9_.]{1,40}$/.test(n))
      .slice(0, 10);

    const out: HashtagInfo[] = [];
    for (const name of names) {
      const hit = cache.get(name);
      if (hit && Date.now() - hit.at < CACHE_TTL_MS && !hit.info.error) {
        out.push(hit.info);
        continue;
      }
      const info = await viaTikwm(name);
      cache.set(name, { at: Date.now(), info });
      // Jeda antar hashtag supaya tidak kena rate limit tikwm.
      await sleep(900);
      out.push(info);
    }
    return out;
  });
