export const FAVICON_URL = "https://cdn.nekohime.site/file/pyle84wm.jpeg";

export const WA_URL_SELECTION = "https://chat.whatsapp.com/GSSOd6AmeiE8576CXgsxCt?s=cl&p=a&iam=2";

export const GEN_MEMBER_COUNTS = [
  { gen: "Gen 1", count: 330 },
  { gen: "Gen 2", count: 97 },
  { gen: "Gen 3", count: 146 },
  { gen: "Gen 4", count: 31 }, // TODO: isi jumlah member
];

/** followers = syarat MINIMAL. Gen 2 tidak punya minimal, tapi MAKSIMAL 500. */
export const GEN_FOLLOWER_REQUIREMENTS = [
  { gen: "Gen 1", followers: 500 },
  { gen: "Gen 2", followers: 500 },
  { gen: "Gen 3", followers: 0 },
  { gen: "Gen 4", followers: 0 },
];

/**
 * Tipe konten per generasi, digunakan oleh AI untuk mendeteksi
 * gen yang tepat berdasarkan caption/bio TikTok pengguna.
 *
 * Gen 1 → creator preset, AMV, L2D, edit video (wajib 500+ followers)
 * Gen 2 → creator konten anime, manga, manhwa, manhua, dll (maksimal 500 followers)
 * Gen 3 → sama seperti Gen 1 (preset/AMV/L2D/edit) tapi bebas followers
 *
 * AI mendeteksi konten dari caption video yang di-submit:
 *   - Jika caption/bio mengandung kata kunci anime (judul anime, karakter,
 *     "anime edit", "amv", dll) → langsung Gen 2
 *   - Jika mengandung "preset", "l2d", "live2d", "amv", "edit" → Gen 1 atau Gen 3
 *     tergantung jumlah followers
 */

/**
 * Aturan penempatan generasi.
 * - Gen 1: creator preset/AMV/L2D/edit dengan MINIMAL 500 followers (wajib seleksi)
 * - Gen 2: creator konten anime, manga, manhwa, manhua (maksimal 500 followers)
 * - Gen 3: creator preset/AMV/L2D/edit dengan KURANG DARI 500 followers (wajib seleksi)
 *
 * Logika pickGen di $action.ts perlu disesuaikan karena sekarang penentuan gen
 * bukan hanya berdasarkan follower count, tapi juga tipe konten (dari caption).
 */
export const GEN_RULES = [
  {
    gen: "Gen 1",
    contentType: "preset" as const,
    minFollowers: 500,
    label: "Creator Preset & AMV",
    desc: "For preset, AMV, L2D and video edit creators with at least 500 followers. The oldest gen and the foundation of the clan.",
  },
  {
    gen: "Gen 2",
    contentType: "anime" as const,
    minFollowers: 0,
    label: "Creator Anime & Manga",
    desc: "For anime, manga, manhwa and manhua content creators. Up to 500 followers, join through the selection group.",
  },
  {
    gen: "Gen 3",
    contentType: "preset" as const,
    minFollowers: 0,
    label: "Creator Preset & AMV (Beginner)",
    desc: "Like Gen 1 but with no follower minimum. Great for preset/AMV/edit creators just starting out.",
  },
  {
    gen: "Gen 4",
    contentType: "preset" as const,
    minFollowers: 0,
    label: "Opening soon",
    desc: "The fourth Five Fail generation. Requirements and content focus will be announced soon.",
  },
] as const;

/** Hashtag wajib yang harus ada di caption video karya. */
export const SELECTION_HASHTAG = "5fcreator";

/**
 * ROSTER ANGGOTA — daftar @username TikTok member yang tampil di
 * "Daftar Anggota" (beranda). Data yang tampil (nickname, avatar, bio,
 * followers, likes, jumlah video) diambil LANGSUNG dari TikTok lewat
 * server (lib/member-tiktok.ts), jadi selalu data asli, bukan dummy.
 *
 * WAJIB diisi: tambahkan satu username per anggota, tanpa tanda "@".
 * Contoh: ["kyunaaajh", "zyypejeje_", "prsttfanz_77"]
 *
 * Kalau masih kosong, halaman anggota akan menampilkan daftar dari
 * data absen (nama WhatsApp) seperti sebelumnya.
 */
export const MEMBER_TIKTOK_USERNAMES: string[] = [
  // isi username member di sini, contoh:
  // "username_anggota1",
  // "username_anggota2",
];

/* ── Leaderboard ─────────────────────────────────────────────────────── */

/**
 * Member yang tidak .absen lebih dari sekian hari disembunyikan dari website
 * (datanya tetap ada di database, dan muncul lagi begitu absen).
 */
export const LEADERBOARD_ACTIVE_DAYS = 7;

/* ── Counter kunjungan (halaman /join) ───────────────────────────────── */

/**
 * Memakai counterapi.dev v2 (sama seperti kageen.my.id).
 * Buat akun gratis di https://counterapi.dev, lalu isi slug workspace kamu di sini.
 * Selama VISIT_COUNTER_WORKSPACE kosong, counter otomatis disembunyikan.
 */
export const VISIT_COUNTER_WORKSPACE = "chiels-team-6112";
export const VISIT_COUNTER_NAME = "visit-fivefail";

/* ── SEO ─────────────────────────────────────────────────────────────── */

/** Domain produksi (tanpa trailing slash). Dipakai untuk canonical, og:url, sitemap & JSON-LD. */
export const SITE_URL = "https://fivepail.my.id";

/**
 * Gambar OG (1200×630) di-host sendiri di /public/og/home.jpg.
 * Sebelumnya memakai URL microlink yang sudah mati (403) sehingga preview
 * share WhatsApp/Telegram/Discord tampil kosong. Self-hosted = permanen.
 */
export const OG_IMAGE_URL = `${SITE_URL}/og/home.jpg?v=3`;
export const SITE_NAME = "Five Fail";
export const SITE_TAGLINE = "Anime Editor & Creator Clan";
export const SITE_DESCRIPTION =
  "Five Fail is an anime editor and creator clan on TikTok. Always open: join Gen 1 to Gen 4 through open selection.";

/* ── Official accounts ── */

export const OFFICIAL_LINKS = [
  { label: "Official TikTok", url: "https://www.tiktok.com/@.five.fail?_r=1&_t=ZS-97OAH4El5mh" },
  { label: "Discord", url: "https://discord.gg/KpTxYqzmB" },
];

/* ── Kredit pembuat ──────────────────────────────────────────────────── */

export const SITE_VERSION = "v10.0";
export const CREATOR_NAME = "Ciel";

/**
 * Akun sosial pembuat. Tambah baris baru di sini (Instagram, GitHub, dll)
 * dan otomatis muncul di teks kredit halaman Home & Join.
 * Link pertama dipakai saat nama "Ciel" diklik.
 */
export const CREATOR_LINKS: { label: string; url: string }[] = [
  { label: "TikTok", url: "https://www.tiktok.com/@inikyujirs" },
  // { label: "Instagram", url: "https://www.instagram.com/username" },
  // { label: "GitHub", url: "https://github.com/username" },
];

/* ── Pengumuman (popup saat website dibuka) ──────────────────────────── */

/**
 * Popup yang muncul saat pengunjung membuka website.
 * - Ganti `id` setiap kali isi pengumuman diganti → pengunjung yang sudah
 *   mencentang "Jangan tampilkan lagi" akan melihat pengumuman baru.
 * - Set ANNOUNCEMENT = null untuk mematikan popup sepenuhnya.
 * - URL (http/https) di dalam `body` otomatis jadi tautan yang bisa diklik.
 */
export const ANNOUNCEMENT: {
  id: string;
  label: string;
  date: string;
  title: string;
  body: string;
  /** Opsional: kutipan (blockquote) yang tampil di bawah `body`. */
  quote?: string;
} | null = {
  id: "ann-2026-11-1b",
  label: "Announcement",
  date: "November 1, 2026",
  title: "Come Join Us",
  body: "Fun admins and members, plus frequent collabs. Why wouldn't you join?",
  quote: "ciel",
};
