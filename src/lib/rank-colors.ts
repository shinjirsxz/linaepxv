/**
 * Gaya foto profil & nama di leaderboard berdasarkan peringkat.
 *
 *  - Peringkat 1-3  → border BERGANTI-GANTI warna (gradient berputar) + nama gradient bergerak
 *  - Peringkat 4+   → TANPA border sama sekali (foto & baris polos)
 *
 * Ganti warna / kecepatan di sini, semua tampilan ikut berubah.
 */

// Warna polos (satu warna, tidak berganti-ganti) untuk border/nama juara 1, 2, 3.
// Ditulis sebagai array 2 elemen sama supaya tetap kompatibel dengan kode gradient di bawah,
// tapi hasilnya warna solid — tidak pelangi/berwarna-warni lagi.
export const TOP_PALETTES: string[][] = [
  ["#e0b53a", "#e0b53a"], // juara 1: emas
  ["#aeb6c2", "#aeb6c2"], // juara 2: perak
  ["#d08a4e", "#d08a4e"], // juara 3: perunggu
];

// Detik per putaran penuh (makin kecil makin cepat)
export const TOP_SECONDS = [2.6, 3.4, 4.2];

export interface RankTone {
  kind: "animated" | "plain";
  /** warna utama (untuk glow), null kalau plain */
  color: string | null;
  /** palet berganti-ganti, hanya untuk juara 1-3 */
  palette: string[] | null;
  /** detik per putaran animasi */
  seconds: number;
  /**
   * true kalau semua warna di palet sama (warna polos). Animasi gradient
   * pada warna polos tidak kelihatan apa-apa tapi tetap memakan CPU/GPU tiap frame,
   * jadi komponen memakai gaya statis kalau flag ini true.
   */
  solid: boolean;
}

export const isSolidPalette = (palette: string[]) => palette.every((c) => c === palette[0]);

export function rankTone(rank: number): RankTone {
  if (rank >= 1 && rank <= 3) {
    const palette = TOP_PALETTES[rank - 1];
    return {
      kind: "animated",
      color: palette[0],
      palette,
      seconds: TOP_SECONDS[rank - 1],
      solid: isSolidPalette(palette),
    };
  }
  return { kind: "plain", color: null, palette: null, seconds: 0, solid: false };
}

export const conicGradient = (palette: string[]) => `conic-gradient(${palette.join(", ")})`;
export const textGradient = (palette: string[]) => `linear-gradient(90deg, ${palette.join(", ")})`;

/**
 * Merapikan nama dari WhatsApp: buang karakter tak terlihat (zero-width, kontrol),
 * rapikan spasi ganda, dan beri cadangan kalau namanya kosong.
 */
export function cleanName(raw: string): string {
  const s = raw
    // eslint-disable-next-line no-control-regex
    .replace(/[\u0000-\u001F\u007F\u200B-\u200F\u202A-\u202E\u2060\uFEFF]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  return s || "Tanpa nama";
}
