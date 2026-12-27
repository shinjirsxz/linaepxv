/**
 * Jadwal maintenance otomatis.
 * Website tutup tiap hari jam 00.00 WIB dan buka lagi jam 01.00 WIB.
 * (= 01.00-02.00 WITA = 02.00-03.00 WIT)
 *
 * Dipakai di tiga tempat:
 *  - src/server.ts                       → server menjawab 503 (halaman maintenance)
 *  - src/lib/maintenance-page.ts         → tampilan halaman maintenance (HTML mandiri, tanpa jam/jadwal)
 *  - src/components/MaintenanceGuard.tsx → tab yang sudah terbuka ikut berganti ke layar maintenance
 *
 * Ubah jam di sini. Untuk mematikan fitur ini, set MAINTENANCE_ENABLED = false.
 */

export const MAINTENANCE_ENABLED = false;
export const MAINTENANCE_START_HOUR_WIB = 0; // mulai maintenance (jam 00.00)
export const MAINTENANCE_END_HOUR_WIB = 1; // website online lagi (jam 01.00)

// Jalur yang tetap hidup saat maintenance (dipakai bot WhatsApp, sudah dilindungi x-bot-secret)
// robots.txt & sitemap harus tetap 200 saat maintenance — 5xx di robots.txt membuat Googlebot berhenti crawl sementara.
export const MAINTENANCE_BYPASS_PREFIXES = ["/api/absen/", "/robots.txt", "/sitemap.xml", "/site.webmanifest"];

const WIB_OFFSET_MS = 7 * 60 * 60 * 1000; // WIB = UTC+7, tanpa daylight saving

/** Jam (0-23) di WIB, dihitung dari UTC sehingga tidak tergantung zona waktu server/perangkat. */
export function wibHour(now: number = Date.now()): number {
  return new Date(now + WIB_OFFSET_MS).getUTCHours();
}

export function isMaintenance(now: number = Date.now()): boolean {
  if (!MAINTENANCE_ENABLED) return false;
  const h = wibHour(now);
  return h >= MAINTENANCE_START_HOUR_WIB && h < MAINTENANCE_END_HOUR_WIB;
}

/** Sisa milidetik sampai website online lagi (0 kalau sedang tidak maintenance). */
export function msUntilOnline(now: number = Date.now()): number {
  if (!isMaintenance(now)) return 0;
  const wib = new Date(now + WIB_OFFSET_MS);
  const openAt = Date.UTC(wib.getUTCFullYear(), wib.getUTCMonth(), wib.getUTCDate(), MAINTENANCE_END_HOUR_WIB);
  return Math.max(0, openAt - (now + WIB_OFFSET_MS));
}

export function isBypassPath(pathname: string): boolean {
  return MAINTENANCE_BYPASS_PREFIXES.some((p) => pathname.startsWith(p));
}
