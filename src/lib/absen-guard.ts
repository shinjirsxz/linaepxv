/**
 * Guard untuk endpoint absen.
 *
 * - requireBotSecret()  → dipakai /api/absen/leaderboard. Hanya bot (yang tahu
 *   ABSEN_API_SECRET) yang boleh. FAIL-CLOSED: kalau env belum diisi, semua
 *   request ditolak (bukan dibiarkan terbuka).
 * - requireSameOrigin() → dipakai server function untuk halaman web publik,
 *   supaya tidak bisa dipanggil lewat curl/script dari luar.
 * - rateLimit()         → pembatas request per IP (best-effort, per isolate).
 *
 * Hanya di-import dari kode server.
 */

function timingSafeEqual(a: string, b: string): boolean {
  const enc = new TextEncoder();
  const x = enc.encode(a);
  const y = enc.encode(b);
  // Panjang tidak sama → tetap loop supaya waktu proses tidak membocorkan panjang secret
  let diff = x.length ^ y.length;
  const len = Math.max(x.length, y.length);
  for (let i = 0; i < len; i++) diff |= (x[i] ?? 0) ^ (y[i] ?? 0);
  return diff === 0;
}

export function clientIp(request: Request): string {
  return (
    request.headers.get("cf-connecting-ip") ??
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    "unknown"
  );
}

const hits = new Map<string, { count: number; resetAt: number }>();

export function rateLimit(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const cur = hits.get(key);
  if (!cur || now > cur.resetAt) {
    hits.set(key, { count: 1, resetAt: now + windowMs });
    if (hits.size > 5000) {
      for (const [k, v] of hits) if (now > v.resetAt) hits.delete(k);
    }
    return true;
  }
  cur.count += 1;
  return cur.count <= max;
}

function deny(status: number, error: string, extra: Record<string, string> = {}) {
  return Response.json(
    { ok: false, error },
    { status, headers: { "cache-control": "no-store", ...extra } },
  );
}

/** Return null kalau lolos, atau Response penolakan kalau tidak. */
export function requireBotSecret(request: Request): Response | null {
  const secret = process.env.ABSEN_API_SECRET;
  if (!secret) {
    console.error("[absen-guard] ABSEN_API_SECRET belum diisi, endpoint ditutup");
    return deny(503, "Endpoint belum dikonfigurasi");
  }
  // Rate limit dulu supaya brute-force secret tidak murah
  if (!rateLimit(`bot:${clientIp(request)}`, 30, 60_000)) {
    return deny(429, "Terlalu banyak request", { "retry-after": "60" });
  }
  const sent = request.headers.get("x-bot-secret") ?? "";
  if (!sent || !timingSafeEqual(sent, secret)) {
    // 404 (bukan 401) supaya endpoint tidak kelihatan ada bagi scanner
    return deny(404, "Not found");
  }
  return null;
}

/** Hanya izinkan request dari halaman website ini sendiri (browser). */
export function requireSameOrigin(request: Request): Response | null {
  if (!rateLimit(`web:${clientIp(request)}`, 60, 60_000)) {
    return deny(429, "Terlalu banyak request", { "retry-after": "60" });
  }
  const site = request.headers.get("sec-fetch-site");
  if (site !== "same-origin") return deny(403, "Forbidden");
  return null;
}
