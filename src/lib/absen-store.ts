/**
 * Baca leaderboard absen dari Supabase (REST, tanpa library tambahan
 * supaya aman di Cloudflare Workers).
 *
 * HANYA dipanggil dari kode server (api/absen/leaderboard.ts dan absen-public.ts).
 * Nama disensor di sini (nomor WA / JID / email → ****) lewat absen-sanitize.ts.
 * Jangan di-import dari komponen React — service key tidak boleh sampai ke browser.
 *
 * Env yang dibutuhkan di hosting website:
 *   SUPABASE_URL
 *   SUPABASE_SERVICE_KEY
 */

import { censorText } from "./absen-sanitize";

export interface LeaderboardEntry {
  rank: number;
  name: string;
  avatarUrl: string | null;
  total: number;
  streak: number;
  lastDate: string | null; // YYYY-MM-DD (WIB)
}

interface Row {
  name: string;
  avatar_url: string | null;
  total: number;
  streak: number;
  last_date: string | null;
}

function config() {
  const url = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_KEY;
  const missing = [!url && "SUPABASE_URL", !key && "SUPABASE_SERVICE_KEY"].filter(Boolean);
  if (!url || !key) {
    throw new Error(`Env belum terbaca di server: ${missing.join(", ")}`);
  }
  return { url: url.replace(/\/$/, ""), key };
}

/** `since` (YYYY-MM-DD, WIB): hanya member yang absen terakhirnya pada/sesudah tanggal itu. */
export async function getLeaderboard(limit = 500, since?: string): Promise<LeaderboardEntry[]> {
  const { url, key } = config();
  const query =
    "select=name,avatar_url,total,streak,last_date" +
    "&total=gt.0" +
    (since ? `&last_date=gte.${since}` : "") +
    "&order=total.desc,last_date.desc.nullslast,updated_at.asc" +
    `&limit=${Math.min(Math.max(limit, 1), 1000)}`;

  const res = await fetch(`${url}/rest/v1/absen_users?${query}`, {
    headers: { apikey: key, Authorization: `Bearer ${key}` },
  });
  if (!res.ok) {
    const body = (await res.text().catch(() => "")).slice(0, 200);
    throw new Error(`Supabase ${res.status}: ${body}`);
  }

  const rows = (await res.json()) as Row[];
  // Peringkat selalu berurutan 1, 2, 3, ... (total sama dipisah lewat urutan
  // query: last_date terbaru dulu, lalu yang lebih dulu mencapai total itu).
  return rows.map((r, i) => ({
    rank: i + 1,
    name: censorText(r.name ?? ""),
    avatarUrl: r.avatar_url,
    total: r.total,
    streak: r.streak,
    lastDate: r.last_date,
  }));
}
