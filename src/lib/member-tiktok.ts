import { createServerFn } from "@tanstack/react-start";
import { getRequest } from "@tanstack/react-start/server";

import { requireSameOrigin } from "./absen-guard";
import { fetchTikTokProfile, type TikTokProfile } from "./tiktok";
import { MEMBER_TIKTOK_USERNAMES } from "./site-config";

/**
 * Data anggota dari TikTok ASLI, server-side.
 *
 * Setiap username di roster `MEMBER_TIKTOK_USERNAMES` (site-config.ts)
 * di-fetch profil publiknya langsung dari TikTok (lib/tiktok.ts), lalu
 * dikirim ke browser sebagai data kartu anggota — nickname, avatar, bio,
 * followers, likes, dan jumlah video semuanya data asli TikTok, bukan
 * dummy. Anggota yang gagal di-scrape (akun private/dihapus/rate limit)
 * ditandai `error` dan ditampilkan sebagai kartu "belum bisa dimuat".
 *
 * Pembatas: same-origin + cache memori server 10 menit per roster, dan
 * profil per username di-cache juga di lib/tiktok-lookup saat lookup
 * manual. Fetch dilakukan paralel (maks 4 bersamaan) biar cepat.
 */

export interface MemberTikTokEntry {
  username: string;
  profile: TikTokProfile | null;
  error?: string;
}

const CACHE_TTL_MS = 10 * 60_000;
let cache: { at: number; entries: MemberTikTokEntry[] } | null = null;

const MAX_CONCURRENT = 4;

async function fetchOne(username: string): Promise<MemberTikTokEntry> {
  try {
    const profile = await fetchTikTokProfile(username);
    return { username, profile };
  } catch (err) {
    return {
      username,
      profile: null,
      error: err instanceof Error ? err.message : "gagal memuat profil",
    };
  }
}

export const fetchMemberTikTokData = createServerFn({ method: "GET" }).handler(
  async (): Promise<{ roster: string[]; entries: MemberTikTokEntry[] }> => {
    const denied = requireSameOrigin(getRequest());
    if (denied) throw new Error("Tidak diizinkan");

    const roster = MEMBER_TIKTOK_USERNAMES.map((u) => u.trim().replace(/^@/, "")).filter(Boolean);
    if (roster.length === 0) return { roster: [], entries: [] };

    if (cache && Date.now() - cache.at < CACHE_TTL_MS && cache.entries.length === roster.length) {
      return { roster, entries: cache.entries };
    }

    const entries: MemberTikTokEntry[] = [];
    // Paralel terbatas: proses 4 username bersamaan, sisanya mengantre.
    for (let i = 0; i < roster.length; i += MAX_CONCURRENT) {
      const batch = roster.slice(i, i + MAX_CONCURRENT);
      entries.push(...(await Promise.all(batch.map(fetchOne))));
    }

    cache = { at: Date.now(), entries };
    return { roster, entries };
  },
);
