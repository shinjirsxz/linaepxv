// Teks halaman Join (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const join = {
  badge: "Open recruitment",
  title: "Gabung Five Fail",
  desc: "Silahkan seleksi terlebih dahulu, lalu ngegas bareng di marga.",
  pathsTitle: "Jalur Masuk",
  pathsDesc: "Baca deskripsi terlebih dahulu sebelum masuk grup.",
  path1: {
    label: "Seleksi",
    badge: "Wajib Seleksi",
    title: "Jalur Seleksi",
    audience: "Khusus creator preset, AMV, L2D, dan edit video (Gen 1 & Gen 3).",
    desc: "Wajib mengikuti seleksi terlebih dahulu. Kamu akan diverifikasi, submit karya, lalu AI menentukan generasimu otomatis berdasarkan caption video & jumlah followers.",
    cta: "Mulai Seleksi",
  },
  path2: {
    label: "Jalur 2",
    badge: "Tanpa Seleksi",
    title: "Jalur Langsung",
    audience: "Khusus creator anime, manga, manhwa, manhua, dan konten sejenis (Gen 2).",
    desc: "Tidak perlu seleksi rumit. Gen 2 khusus untuk creator konten anime, manga, manhwa, manhua. Langsung masuk dan onboarding tanpa syarat followers.",
    cta: "Gabung Langsung",
  },
  reqTitle: "Syarat Umum",
  requirements: [
    { title: "Umur 13+", desc: "Wajib berusia minimal 13 tahun." },
    { title: "Creator aktif", desc: "Preset, AMV, anime edit, manga, atau konten kreatif lainnya." },
    { title: "Siap CN", desc: "Akun siap change name & pakai hashtag marga." },
  ],
  genReqTitle: "Syarat per Generasi",
  genReqDesc:
    "Tiga generasi dengan fokus konten berbeda. AI secara otomatis menentukan generasimu dari caption video & jumlah followers.",
  genRequirements: [
    {
      gen: "Gen 1",
      subtitle: "Creator Preset & AMV",
      followers: 500,
      note: "Minimal 500 followers TikTok. Wajib seleksi. Khusus creator preset, AMV, L2D, dan edit video.",
    },
    {
      gen: "Gen 2",
      subtitle: "Creator Anime & Manga",
      followers: 0,
      note: "Bebas followers, tanpa seleksi ketat. Khusus creator konten anime, manga, manhwa, manhua, dan sejenisnya.",
    },
    {
      gen: "Gen 3",
      subtitle: "Creator Preset & AMV (Pemula)",
      followers: 0,
      note: "Sama seperti Gen 1 tapi tanpa syarat followers minimal. Wajib seleksi. Cocok untuk yang baru mulai bikin konten preset/AMV/edit.",
    },
  ],
  flowTitle: "Alur Seleksi",
  flow: [
    "Masuk grup WhatsApp seleksi.",
    "Perkenalan & verifikasi akun TikTok.",
    "Submit karya / portfolio singkat.",
    "Review oleh admin marga.",
    "Pengumuman & onboarding ke Five Fail.",
  ],
  ctaTitle: "Siap gabung?",
  ctaDesc: "Pilih jalurmu dan masuk grup sekarang - admin akan memandu langkah selanjutnya.",
  readme: "Baca Tentang",
} as const;
