import { createFileRoute } from "@tanstack/react-router";

import { getLeaderboard, type LeaderboardEntry } from "../../../lib/absen-store";
import { requireBotSecret } from "../../../lib/absen-guard";
import { encryptPayload } from "../../../lib/absen-crypto";

/**
 *   GET /api/absen/leaderboard
 *
 * KHUSUS BOT. Wajib header:  x-bot-secret: <ABSEN_API_SECRET>
 * Tanpa header / salah → 404. Kalau ABSEN_API_SECRET belum diisi → 503 (ditutup).
 *
 * Halaman web TIDAK memakai endpoint ini; halaman web memakai server function
 * di src/lib/absen-public.ts.
 *
 * JID / nomor WhatsApp sengaja TIDAK ikut dikirim, dan nama yang berisi nomor/email
 * disensor di absen-store.ts.
 *
 * Respons DIENKRIPSI (AES-256-GCM, lihat lib/absen-crypto.ts):
 *   { ok, enc: "aes-256-gcm", iv, data }  → bot wajib mendekripsi `data`.
 */

// Cache di memori server 5 detik supaya database tidak dihantam tiap request.
const CACHE_MS = 5_000;
let cache: { at: number; entries: LeaderboardEntry[] } | null = null;

async function entriesCached() {
  if (cache && Date.now() - cache.at < CACHE_MS) return cache.entries;
  const entries = await getLeaderboard(500);
  cache = { at: Date.now(), entries };
  return entries;
}

export const Route = createFileRoute("/api/absen/leaderboard")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const denied = requireBotSecret(request);
        if (denied) return denied;

        try {
          const entries = await entriesCached();
          const body = await encryptPayload({ ok: true, ts: Date.now(), entries });
          return Response.json(body, { headers: { "cache-control": "no-store" } });
        } catch (error) {
          console.error("[absen] leaderboard gagal:", error);
          return Response.json(
            { ok: false, error: "Leaderboard could not be loaded" },
            { status: 500, headers: { "cache-control": "no-store" } },
          );
        }
      },
    },
  },
});
