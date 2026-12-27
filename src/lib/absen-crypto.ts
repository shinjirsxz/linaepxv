/**
 * Enkripsi respons /api/absen/leaderboard (AES-256-GCM, Web Crypto API
 * → jalan di Cloudflare Workers maupun Node 20+, tanpa library tambahan).
 *
 * Kunci : SHA-256("absen-enc-v1:" + (ABSEN_ENC_KEY || ABSEN_API_SECRET))
 *         Disarankan isi ABSEN_ENC_KEY sendiri (beda dengan ABSEN_API_SECRET).
 * Format: { ok: true, enc: "aes-256-gcm", iv: <base64 12 byte>, data: <base64 ciphertext||tag> }
 * Isi terenkripsi: JSON { ok: true, ts: <ms>, entries: [...] }
 *
 * Hanya di-import dari kode server.
 */

const enc = new TextEncoder();

function toBase64(bytes: Uint8Array): string {
  let s = "";
  for (let i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]);
  return btoa(s);
}

async function deriveKey(): Promise<CryptoKey> {
  const secret = process.env.ABSEN_ENC_KEY || process.env.ABSEN_API_SECRET;
  if (!secret) throw new Error("ABSEN_ENC_KEY / ABSEN_API_SECRET belum diisi");
  const hash = await crypto.subtle.digest("SHA-256", enc.encode(`absen-enc-v1:${secret}`));
  return crypto.subtle.importKey("raw", hash, { name: "AES-GCM" }, false, ["encrypt"]);
}

export async function encryptPayload(payload: unknown) {
  const key = await deriveKey();
  const iv = crypto.getRandomValues(new Uint8Array(12)); // IV baru tiap request
  const plain = enc.encode(JSON.stringify(payload));
  const cipher = new Uint8Array(await crypto.subtle.encrypt({ name: "AES-GCM", iv }, key, plain));
  return { ok: true, enc: "aes-256-gcm", iv: toBase64(iv), data: toBase64(cipher) };
}
