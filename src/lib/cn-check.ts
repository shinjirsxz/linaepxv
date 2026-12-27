/**
 * Deteksi "CN" (display name / nama tampilan TikTok — yang tampil di atas
 * @username) untuk syarat join Five Fail.
 *
 * Tag yang diterima (boleh ditulis dengan huruf/angka gaya unicode):
 *   - 火
 *   - 𝟓𝐅  (5F)
 *   - 𝐅𝐢𝐯𝐞𝐅𝐚𝐢𝐥  (FiveFail)
 *
 * File ini dipakai bersama oleh client (langkah 3 di /join) dan server
 * (endpoint /api/selection/*) supaya aturannya selalu sama.
 */

export const CN_TAGS = ["火", "𝟓𝐅", "𝐅𝐢𝐯𝐞𝐅𝐚𝐢𝐥"] as const;

export interface CnCheckResult {
  valid: boolean;
  /** Tag yang cocok, ditulis dalam bentuk aslinya (mis. "𝟓𝐅"), atau null. */
  matched: (typeof CN_TAGS)[number] | null;
}

/** Ubah huruf/angka gaya unicode (𝟓𝐅, ５Ｆ, dst) jadi ASCII biasa + huruf kecil. */
function toPlain(input: string): string {
  return input
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
    .toLowerCase();
}

export function detectCnTag(nickname: string): CnCheckResult {
  const raw = nickname ?? "";

  if (raw.includes("火")) return { valid: true, matched: "火" };

  const plain = toPlain(raw);

  // "FiveFail" — spasi antar kata diabaikan ("Five Fail" tetap terdeteksi)
  if (plain.replace(/\s+/g, "").includes("fivefail")) {
    return { valid: true, matched: "𝐅𝐢𝐯𝐞𝐅𝐚𝐢𝐥" };
  }

  // "5F" — dicek pada teks asli (tanpa buang spasi) supaya "lima 5 fan" tidak lolos
  if (plain.includes("5f")) return { valid: true, matched: "𝟓𝐅" };

  return { valid: false, matched: null };
}
