import { VISIT_COUNTER_NAME, VISIT_COUNTER_WORKSPACE } from "./site-config";

/**
 * Counter kunjungan lewat counterapi.dev v2 (cara kerja sama seperti kageen.my.id):
 *   1. GET  /v2/<workspace>/<counter>/up  → menambah hitungan +1
 *   2. GET  /v2/<workspace>/<counter>     → membaca angka terbaru (data.up_count)
 *
 * Hanya jalan di browser. Dipanggil sekali per muat halaman (promise di-cache di modul),
 * jadi pindah-pindah halaman di dalam SPA atau re-render React tidak menambah hitungan lagi.
 */
const BASE = "https://api.counterapi.dev/v2";

let pending: Promise<number | null> | null = null;

export function hitVisitCounter(): Promise<number | null> {
  if (!VISIT_COUNTER_WORKSPACE || typeof window === "undefined") return Promise.resolve(null);
  if (pending) return pending;

  const url = `${BASE}/${VISIT_COUNTER_WORKSPACE}/${VISIT_COUNTER_NAME}`;
  const readCount = async (res: Response): Promise<number | null> => {
    if (!res.ok) {
      console.warn(`[visit-counter] ${res.url} → HTTP ${res.status}`);
      return null;
    }
    const json = (await res.json()) as { data?: { up_count?: number } };
    const n = json.data?.up_count;
    return typeof n === "number" ? n : null;
  };
  pending = (async () => {
    try {
      // 1) tambah hitungan (respons /up bisa saja berisi angka lama karena cache API)
      const fromUp = await readCount(await fetch(`${url}/up`, { cache: "no-store" }));
      // 2) baca ulang dengan query unik supaya tidak kena cache; ambil angka terbesar
      let fromGet: number | null = null;
      try {
        fromGet = await readCount(await fetch(`${url}?t=${Date.now()}`, { cache: "no-store" }));
      } catch {
        /* abaikan, pakai angka dari /up */
      }
      if (fromUp === null && fromGet === null) return null;
      return Math.max(fromUp ?? 0, fromGet ?? 0);
    } catch (e) {
      console.warn("[visit-counter] gagal menghubungi counterapi.dev:", e);
      return null;
    }
  })();
  return pending;
}

/** 1234 → "1.2K", 1234567 → "1.2M" (di bawah 1000 tampil apa adanya). */
export function formatCompact(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return String(n);
}
