// Teks halaman direktori anggota (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const members = {
  title: "Anggota FIVEFAIL",
  desc: "Daftar anggota marga dengan data profil TikTok asli (nickname, avatar, bio, followers) yang diambil langsung dari TikTok.",
  total: "599 kreator terdaftar",
  showing: "Menampilkan {shown} dari {total} anggota",
  searchLabel: "Cari anggota",
  searchPlaceholder: "Cari username TikTok…",
  empty: "Belum ada anggota yang terdeteksi.",
  emptyDesc: "Anggota muncul di sini setelah namanya memakai tag marga dan tercatat absen.",
  noResults: "Tidak ditemukan anggota dengan nama itu.",
  loadFail: "Daftar anggota belum bisa dimuat.",
  retry: "Coba lagi",
  loading: "Memuat anggota…",
  rank: "Peringkat",
  totalAbsen: "Total absen",
  streak: "Streak",
  lastAbsen: "Terakhir absen",
  tag: "Tag terdeteksi",
  close: "Tutup",
  absenCount: "{n}x absen",
  lookupButton: "Cari di TikTok",
  lookupSearching: "Mencari di TikTok…",
  lookupResult: "Hasil TikTok",
  lookupHint:
    "Daftar anggota memakai data TikTok asli dari roster di site-config. Profil siapa pun juga bisa dicari: ketik @username lalu tekan Enter.",
  lookupInvalid: "Format username TikTok tidak valid.",
  openProfile: "Buka profil TikTok",
  bio: "Bio",
} as const;
