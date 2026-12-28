/**
 * Helper untuk mengambil data publik TikTok (profil & caption video)
 * SCRAPE LANGSUNG ke TikTok / scraper pihak ketiga — TANPA API berkey:
 *  - Profil TikTok  → scrape halaman profil www.tiktok.com/@<username>,
 *    data diambil dari JSON embedded `__UNIVERSAL_DATA_FOR_REHYDRATION__`
 *    (fallback: `SIGI_STATE` legacy, lalu tikwm.com sebagai cadangan)
 *  - Caption video → scrape (savetik.io, fallback tikwm.com)
 * Ini BUKAN API resmi TikTok — konsekuensinya:
 *  - Kalau TikTok mengubah struktur halaman / menambah bot-check,
 *    scraping bisa berhenti bekerja sampai parser disesuaikan.
 *  - TikTok kadang menyajikan halaman WAF (verifikasi) ke IP datacenter;
 *    fallback tikwm menutupi kasus itu.
 *  - Tes dulu di `bun dev` sebelum production, dan pantau setelah deploy.
 */

// Profil diambil lewat scrape halaman TikTok langsung, plus cadangan tikwm.
const TIKWM_USER_URL = "https://www.tikwm.com/api/user/posts";
// Caption video diambil lewat scrape (bukan API resmi). Urutan:
//  1) savetik.io  → POST form, respons berisi potongan HTML
//  2) tikwm.com   → GET JSON (dipakai sebagai cadangan kalau savetik gagal)
const SAVETIK_URL = "https://savetik.io/api/ajaxSearch";
const TIKWM_URL = "https://www.tikwm.com/api/";
const SCRAPE_UA =
  "Mozilla/5.0 (Linux; Android 10) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/148.0.0.0 Mobile Safari/537.36";
// UA desktop untuk scrape halaman profil TikTok (JSON embedded di halaman
// desktop lebih lengkap daripada versi mobile).
const DESKTOP_UA =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36";

export interface TikTokProfile {
  username: string;
  nickname: string;
  avatarUrl: string;
  bio: string;
  followerCount: number;
  followingCount?: number;
  heartCount?: number;
  videoCount?: number;
  verified?: boolean;
  privateAccount?: boolean;
}

/** Bentuk data user di JSON embedded halaman profil TikTok (baru & legacy). */
interface TikTokUserInfo {
  user?: {
    uniqueId?: string;
    nickname?: string;
    signature?: string | null;
    avatarLarger?: string;
    avatarMedium?: string;
    avatarThumb?: string;
    verified?: boolean;
    privateAccount?: boolean;
  };
  stats?: {
    followerCount?: number;
    followingCount?: number;
    heart?: number;
    heartCount?: number;
    videoCount?: number;
  };
}

interface TikwmUserResponse {
  code?: number;
  msg?: string;
  data?: {
    user?: {
      unique_id?: string;
      nickname?: string;
      signature?: string;
      avatar?: string;
    };
    videos?: Array<{
      author?: { unique_id?: string; nickname?: string; avatar?: string };
    }>;
  };
}

interface SavetikResponse {
  status?: string | boolean; // "ok" saat sukses
  data?: string; // potongan HTML hasil render savetik
  mess?: string;
}

interface TikwmResponse {
  code?: number;
  msg?: string;
  data?: { title?: string };
}

export class TikTokLookupError extends Error {}

/**
 * fetch() dengan retry + exponential backoff, sesuai anjuran resmi
 * API stalker (retry hanya untuk error 5xx/timeout, backoff
 * 1s → 2s → 4s). Ini membantu kasus "Terjadi kesalahan. Coba lagi."
 * yang sebenarnya cuma hiccup sesaat di server pihak ketiga.
 */
async function fetchWithRetry(
  url: string,
  headers: Record<string, string> = {},
  attempts = 3,
): Promise<Response> {
  let lastErr: unknown;
  for (let i = 0; i < attempts; i++) {
    try {
      const res = await fetch(url, { headers: { Accept: "application/json", ...headers } });
      if (res.status < 500) return res; // sukses atau 4xx: jangan retry
      lastErr = new Error(`HTTP ${res.status}`);
    } catch (err) {
      lastErr = err;
    }
    if (i < attempts - 1) {
      await new Promise((r) => setTimeout(r, 1000 * 2 ** i));
    }
  }
  throw lastErr instanceof Error ? lastErr : new Error("fetch failed");
}

/**
 * Link TikTok yang di-share dari HP biasanya berupa short link
 * (vt.tiktok.com/xxxx atau vm.tiktok.com/xxxx). Beberapa API downloader
 * pihak ketiga tidak mengikuti redirect short link ini dengan benar,
 * jadi kita resolve dulu ke URL video penuh (yang mengandung
 * /@user/video/1234...) sebelum dikirim ke API downloader.
 */
async function resolveTikTokUrl(url: string): Promise<string> {
  try {
    const res = await fetchWithTimeout(
      url,
      {
        method: "GET",
        redirect: "follow",
        headers: {
          "User-Agent":
            "Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
        },
      },
      6000,
    );
    // `res.url` adalah URL final setelah semua redirect (301/302) diikuti.
    if (res.url) return res.url;
  } catch {
    // Kalau gagal resolve (termasuk timeout), pakai URL asli — scraper
    // downloader mungkin bisa follow redirect sendiri.
  }
  return url;
}

/** Decode HTML entity dasar (&amp; &quot; &#39; &#x27; dst) tanpa dependency. */
function decodeHtmlEntities(str: string): string {
  return str
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(parseInt(d, 10)))
    .replace(/&quot;/g, '"')
    .replace(/&apos;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&");
}

/** Buang tag HTML di dalam potongan teks, lalu decode entity-nya. */
function htmlToText(html: string): string {
  return decodeHtmlEntities(html.replace(/<[^>]*>/g, " "))
    .replace(/\s+/g, " ")
    .trim();
}

/** fetch dengan timeout (Workers/Node 18+ mendukung AbortController). */
async function fetchWithTimeout(url: string, init: RequestInit, ms = 8000): Promise<Response> {
  const ctrl = new AbortController();
  const t = setTimeout(() => ctrl.abort(), ms);
  try {
    return await fetch(url, { ...init, signal: ctrl.signal });
  } finally {
    clearTimeout(t);
  }
}

/**
 * Scrape #1 — savetik.io. Respons `data` berupa HTML; caption ada di
 * elemen <h3> pertama (`.content h3`).
 */
async function scrapeCaptionSavetik(videoUrl: string): Promise<string> {
  const form = new URLSearchParams({ q: videoUrl, cursor: "0", page: "0", lang: "en" });
  const res = await fetchWithTimeout(SAVETIK_URL, {
    method: "POST",
    headers: {
      accept: "*/*",
      "accept-language": "id-ID,id;q=0.9,en-US;q=0.8,en;q=0.7",
      "content-type": "application/x-www-form-urlencoded; charset=UTF-8",
      origin: "https://savetik.io",
      referer: "https://savetik.io/en",
      "user-agent": SCRAPE_UA,
      "x-requested-with": "XMLHttpRequest",
    },
    body: form.toString(),
  });
  if (!res.ok) throw new Error(`savetik HTTP ${res.status}`);

  const json = (await res.json()) as SavetikResponse;
  if ((json.status !== "ok" && json.status !== true) || !json.data) {
    throw new Error(json.mess || "savetik: respons kosong");
  }

  // Ambil <h3> pertama (judul/caption). Fallback ke <title> kalau tidak ada.
  const h3 = json.data.match(/<h3[^>]*>([\s\S]*?)<\/h3>/i);
  const caption = h3 ? htmlToText(h3[1]) : "";
  if (!caption) throw new Error("savetik: caption tidak ditemukan");
  return caption;
}

/** Scrape #2 (cadangan) — tikwm.com, JSON dengan field `data.title`. */
async function scrapeCaptionTikwm(videoUrl: string): Promise<string> {
  const res = await fetchWithTimeout(`${TIKWM_URL}?url=${encodeURIComponent(videoUrl)}&hd=1`, {
    headers: { "user-agent": "Mozilla/5.0", accept: "application/json" },
  });
  if (!res.ok) throw new Error(`tikwm HTTP ${res.status}`);

  const json = (await res.json()) as TikwmResponse;
  const title = json.data?.title;
  if (json.code !== 0 || typeof title !== "string") {
    throw new Error(json.msg || "tikwm: respons tidak valid");
  }
  return title.trim();
}

/**
 * Scrape #3 — halaman video www.tiktok.com langsung. Caption ada di
 * JSON embedded `__UNIVERSAL_DATA_FOR_REHYDRATION__` → itemStruct.desc
 * (fallback: SIGI_STATE → ItemModule). Sering kena WAF dari IP datacenter,
 * tapi tetap berguna kalau savetik/tikwm mati bersamaan.
 */
async function scrapeCaptionTikTokPage(videoUrl: string): Promise<string> {
  const res = await fetchWithTimeout(videoUrl, {
    headers: {
      "user-agent": DESKTOP_UA,
      accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
      "accept-language": "en-US,en;q=0.9,id;q=0.8",
    },
  }, 10000);
  if (!res.ok) throw new Error(`tiktok.com HTTP ${res.status}`);
  const html = await res.text();
  if (html.length < 5000) throw new Error("tiktok.com: halaman WAF/verifikasi");

  // Cari field `desc` di JSON embedded video (itemStruct / ItemModule).
  const universal = extractEmbeddedJson(html, "__UNIVERSAL_DATA_FOR_REHYDRATION__");
  const sigi = universal ?? extractEmbeddedJson(html, "SIGI_STATE");
  const desc = findDescDeep(sigi);
  if (desc) return desc.trim();
  throw new Error("tiktok.com: caption video tidak ditemukan");
}

/** Cari field `desc` dari item video di struktur JSON embedded secara rekursif. */
function findDescDeep(node: unknown, depth = 0): string | null {
  if (depth > 8 || node == null) return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findDescDeep(child, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof node !== "object") return null;
  const obj = node as Record<string, unknown>;
  if (
    typeof obj.desc === "string" &&
    obj.desc.length > 0 &&
    (obj.id || obj.video || obj.author)
  ) {
    return obj.desc;
  }
  for (const value of Object.values(obj)) {
    const found = findDescDeep(value, depth + 1);
    if (found) return found;
  }
  return null;
}

/**
 * Ambil caption video TikTok dengan scrape. SEMUA scraper (savetik, tikwm,
 * halaman TikTok langsung) dijalankan BERSAMAAN dan yang pertama berhasil
 * dipakai — jadi total waktu ≈ scraper tercepat, bukan penjumlahan semua
 * timeout. Kalau semuanya gagal, ulang sekali setelah jeda singkat.
 */
async function scrapeTikTokCaption(videoUrl: string): Promise<string> {
  const scrapers: Array<[string, (u: string) => Promise<string>]> = [
    ["savetik", scrapeCaptionSavetik],
    ["tikwm", scrapeCaptionTikwm],
    ["tiktok.com", scrapeCaptionTikTokPage],
  ];
  const errors: string[] = [];

  for (let round = 0; round < 2; round++) {
    try {
      return await Promise.any(
        scrapers.map(async ([name, fn]) => {
          try {
            return await fn(videoUrl);
          } catch (err) {
            errors.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
            throw err;
          }
        }),
      );
    } catch {
      if (round === 0) await new Promise((r) => setTimeout(r, 700));
    }
  }
  console.error(`[scrapeTikTokCaption] semua scraper gagal untuk ${videoUrl}:`, errors.join(" | "));
  throw new TikTokLookupError("Link video tidak ditemukan / tidak bisa diproses. Coba lagi nanti.");
}

/**
 * Ambil isi <script id="..."> berupa JSON dari HTML halaman profil.
 * TikTok menaruh data profil di `__UNIVERSAL_DATA_FOR_REHYDRATION__`
 * (halaman baru) atau `SIGI_STATE` (halaman legacy).
 */
function extractEmbeddedJson(html: string, id: string): unknown | null {
  const re = new RegExp(`<script[^>]*id="${id}"[^>]*>([\\s\\S]*?)</script>`, "i");
  const m = html.match(re);
  if (!m) return null;
  try {
    return JSON.parse(m[1]);
  } catch {
    return null;
  }
}

/** Cari blok { user, stats } di dalam struktur JSON embedded secara rekursif. */
function findUserInfoDeep(node: unknown, depth = 0): TikTokUserInfo | null {
  if (depth > 8 || node == null) return null;
  if (Array.isArray(node)) {
    for (const child of node) {
      const found = findUserInfoDeep(child, depth + 1);
      if (found) return found;
    }
    return null;
  }
  if (typeof node !== "object") return null;
  const obj = node as Record<string, unknown>;
  if (obj.user && obj.stats && typeof obj.user === "object" && typeof obj.stats === "object") {
    return obj as TikTokUserInfo;
  }
  for (const value of Object.values(obj)) {
    const found = findUserInfoDeep(value, depth + 1);
    if (found) return found;
  }
  return null;
}

/**
 * Scrape #1 (utama) — halaman profil www.tiktok.com/@<username>.
 * Data profil ada di JSON embedded `__UNIVERSAL_DATA_FOR_REHYDRATION__`,
 * fallback ke `SIGI_STATE` untuk halaman legacy.
 */
async function scrapeProfileTikTokPage(username: string): Promise<TikTokProfile> {
  const res = await fetchWithRetry(`https://www.tiktok.com/@${encodeURIComponent(username)}?lang=en`, {
    "user-agent": DESKTOP_UA,
    accept: "text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8",
    "accept-language": "en-US,en;q=0.9,id;q=0.8",
    "cache-control": "no-cache",
    "sec-ch-ua": '"Chromium";v="131", "Not_A Brand";v="24"',
    "sec-ch-ua-mobile": "?0",
    "sec-ch-ua-platform": '"Windows"',
    "sec-fetch-dest": "document",
    "sec-fetch-mode": "navigate",
    "sec-fetch-site": "none",
    "upgrade-insecure-requests": "1",
  });
  if (!res.ok) throw new Error(`tiktok.com HTTP ${res.status}`);

  const html = await res.text();
  // Halaman WAF/verifikasi TikTok berukuran sangat kecil → pasti gagal parse.
  if (html.length < 5000) throw new Error("tiktok.com: halaman WAF/verifikasi");

  const userInfo =
    // Halaman baru: __UNIVERSAL_DATA_FOR_REHYDRATION__ → __DEFAULT_SCOPE__["webapp.user-detail"].userInfo
    findUserInfoDeep(extractEmbeddedJson(html, "__UNIVERSAL_DATA_FOR_REHYDRATION__")) ??
    // Halaman legacy: SIGI_STATE → UserModule.users[<uniqueId>]
    findUserInfoDeep(extractEmbeddedJson(html, "SIGI_STATE"));

  if (!userInfo?.user?.uniqueId) throw new Error("tiktok.com: data profil tidak ditemukan");

  const u = userInfo.user;
  const st = userInfo.stats ?? {};
  return {
    username: u.uniqueId!,
    nickname: u.nickname || u.uniqueId!,
    avatarUrl: u.avatarLarger || u.avatarMedium || u.avatarThumb || "",
    bio: u.signature ?? "",
    followerCount: st.followerCount ?? 0,
    followingCount: st.followingCount,
    heartCount: st.heart ?? st.heartCount,
    videoCount: st.videoCount,
    verified: u.verified,
    privateAccount: u.privateAccount,
  };
}

/**
 * Scrape #2 (cadangan) — tikwm.com /api/user/info. Endpoint ini menyediakan
 * statistik lengkap (followers, following, likes, jumlah video), dipakai
 * hanya saat halaman TikTok disajikan WAF ke IP server.
 */
async function scrapeProfileTikwm(username: string): Promise<TikTokProfile> {
  const res = await fetchWithTimeout(
    `${TIKWM_URL}user/info?unique_id=${encodeURIComponent(username)}`,
    { headers: { "user-agent": "Mozilla/5.0", accept: "application/json" } },
  );
  if (!res.ok) throw new Error(`tikwm HTTP ${res.status}`);

  const json = (await res.json()) as TikwmUserResponse & {
    data?: {
      user?: { unique_id?: string; nickname?: string; signature?: string; avatar?: string };
      stats?: {
        follower_count?: number;
        following_count?: number;
        heart_count?: number;
        video_count?: number;
      };
    };
  };
  const u = json.data?.user;
  const s = json.data?.stats;
  if (json.code !== 0 || !u?.unique_id) throw new Error(json.msg || "tikwm: profil tidak ditemukan");

  return {
    username: u.unique_id,
    nickname: u.nickname || u.unique_id,
    avatarUrl: u.avatar || "",
    bio: u.signature ?? "",
    followerCount: s?.follower_count ?? 0,
    followingCount: s?.following_count,
    heartCount: s?.heart_count,
    videoCount: s?.video_count,
  };
}

/**
 * Ambil profil TikTok publik berdasarkan username (boleh diawali "@") lewat
 * SCRAPE langsung ke halaman profil TikTok. Melempar `TikTokLookupError`
 * kalau akun tidak ditemukan atau scraping gagal.
 */
export async function fetchTikTokProfile(username: string): Promise<TikTokProfile> {
  const clean = username.trim().replace(/^@/, "");
  if (!/^[a-zA-Z0-9._]{2,24}$/.test(clean)) {
    throw new TikTokLookupError("Format username TikTok tidak valid.");
  }

  const scrapers: Array<[string, (u: string) => Promise<TikTokProfile>]> = [
    ["tiktok.com", scrapeProfileTikTokPage],
    ["tikwm", scrapeProfileTikwm],
  ];
  const errors: string[] = [];

  // Dua scraper dijalankan BERSAMAAN; yang pertama berhasil dipakai
  // (pola yang sama dengan scrapeTikTokCaption di bawah).
  for (let round = 0; round < 2; round++) {
    try {
      return await Promise.any(
        scrapers.map(async ([name, fn]) => {
          try {
            return await fn(clean);
          } catch (err) {
            errors.push(`${name}: ${err instanceof Error ? err.message : String(err)}`);
            throw err;
          }
        }),
      );
    } catch {
      if (round === 0) await new Promise((r) => setTimeout(r, 700));
    }
  }
  console.error(`[fetchTikTokProfile] semua scraper gagal untuk @${clean}:`, errors.join(" | "));
  throw new TikTokLookupError(
    "Akun TikTok tidak ditemukan / tidak bisa diperiksa. Pastikan username benar, akun publik, lalu coba lagi.",
  );
}

/** Normalisasi teks untuk pencocokan: unicode gaya (𝟓𝐅) → ASCII + lowercase. */
function normalizeMatchText(input: string): string {
  return (input ?? "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u200b-\u200f\u2060\ufeff]/g, "")
    .toLowerCase();
}

/** Ekstrak daftar hashtag (#xxx) dari caption yang sudah dinormalisasi. */
export function extractHashtags(caption: string): string[] {
  const plain = normalizeMatchText(caption);
  const tags = [...plain.matchAll(/#([a-z0-9_.]{1,40})/g)].map((m) => m[1]);
  return [...new Set(tags)];
}

/**
 * Cek apakah caption ("title") sebuah video TikTok mengandung hashtag
 * tertentu (tanpa tanda "#", perbandingan tidak case-sensitive), lewat
 * hasil scrape di atas (savetik.io → tikwm.com → halaman TikTok langsung).
 * Teks dinormalisasi dulu supaya hashtag yang ditulis pakai huruf gaya
 * unicode (𝟓𝐅𝐜𝐫𝐞𝐚𝐭𝐨𝐫 dll) tetap terdeteksi.
 */
export async function verifyTikTokVideoHashtag(
  videoUrl: string,
  hashtag: string,
): Promise<{ ok: boolean; caption: string; hashtags: string[] }> {
  let parsed: URL;
  try {
    parsed = new URL(videoUrl);
  } catch {
    throw new TikTokLookupError("Link video tidak valid.");
  }
  const host = parsed.hostname.replace(/^www\./, "");
  if (!/(^|\.)tiktok\.com$/.test(host)) {
    throw new TikTokLookupError("Link harus berupa link video TikTok (tiktok.com atau vt.tiktok.com).");
  }

  // Short link (vt.tiktok.com/vm.tiktok.com) → resolve dulu ke URL penuh,
  // karena situs downloader sering gagal memproses short link.
  const isShortLink = /^(vt|vm)\.tiktok\.com$/.test(host);
  const resolvedUrl = isShortLink ? await resolveTikTokUrl(parsed.toString()) : parsed.toString();

  const caption = await scrapeTikTokCaption(resolvedUrl);
  const plain = normalizeMatchText(caption);
  const wanted = normalizeMatchText(hashtag).replace(/^#/, "");
  const hashtags = extractHashtags(caption);
  const ok = hashtags.some((t) => t === wanted) || plain.includes(`#${wanted}`);

  return { ok, caption, hashtags };
}
