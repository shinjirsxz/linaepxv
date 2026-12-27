import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";
import { z } from "zod";

import { requireSameOrigin } from "./absen-guard";
import { detectCnTag, type CnCheckResult } from "./cn-check";
import { fetchTikTokProfile, type TikTokProfile } from "./tiktok";

/**
 * Lookup profil TikTok publik untuk direktori member (home).
 *
 * Dipanggil dari browser lewat server function — scraping TikTok TIDAK
 * pernah jalan di client, hanya di server, memakai `fetchTikTokProfile`
 * yang sama dengan alur seleksi (`POST /api/selection/tiktok-profile`).
 *
 * Kenapa endpoint ini ada: repo TIDAK punya daftar username TikTok
 * member yang tersimpan (tabel `absen_users` hanya berisi nama WhatsApp,
 * avatar, total absen, streak, dan tanggal — tanpa kolom username).
 * Jadi daftar lengkap member TIDAK bisa dibangun dari data tersimpan;
 * yang bisa dilakukan adalah lookup live per @username yang dicari
 * pengunjung (lihat MemberDirectory). Kalau suatu hari ada sumber
 * username (mis. kolom `tiktok_username` di `absen_users` atau tabel
 * member), daftar lengkap bisa diambil dari sana dan diperkaya lewat
 * fungsi ini per username.
 *
 * Pembatas: hanya same-origin (browser website ini) + rate limit 60
 * request/menit/IP (lihat `requireSameOrigin`), dan cache memori server
 * 10 menit per username supaya scraper tidak dihantam berulang kali
 * untuk username yang sama.
 */

export interface TikTokLookupResult {
  profile: TikTokProfile;
  cn: CnCheckResult;
}

const CACHE_TTL_MS = 10 * 60_000;
const CACHE_MAX = 200;
const cache = new Map<string, { at: number; result: TikTokLookupResult }>();

export const lookupTikTokProfile = createServerFn({ method: "GET" })
  .validator(z.object({ username: z.string().trim().min(1).max(30) }))
  .handler(async ({ data }): Promise<TikTokLookupResult> => {
    const denied = requireSameOrigin(getRequest());
    if (denied) throw new Error("Tidak diizinkan");

    const clean = data.username.trim().replace(/^@/, "");
    const key = clean.toLowerCase();
    const hit = cache.get(key);
    if (hit && Date.now() - hit.at < CACHE_TTL_MS) return hit.result;

    const profile = await fetchTikTokProfile(clean);
    const result: TikTokLookupResult = { profile, cn: detectCnTag(profile.nickname) };

    cache.set(key, { at: Date.now(), result });
    if (cache.size > CACHE_MAX) {
      const oldest = cache.keys().next().value;
      if (oldest !== undefined) cache.delete(oldest);
    }
    return result;
  });
