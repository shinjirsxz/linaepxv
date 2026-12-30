// Teks halaman hashtag & pencarian TikTok (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const tiktok = {
  hashtagTitle: "Hashtag Five Fail",
  hashtagDesc: "Data live via TikTok",
  views: "Jumlah Penonton",
  videos: "Jumlah Video",
  notFound: "Tidak ditemukan",
  loadFail: "Gagal memuat",
  rateLimit: "Gagal memuat (rate limit)",
  searchTitle: "Cari Akun TikTok",
  searchDesc: "Cek profil akun TikTok lewat username",
  searchPlaceholder: "username tiktok",
  searchBtn: "Cari",
  accountNotFound: "Akun tidak ditemukan.",
  searchFail: "Gagal memuat. Coba lagi.",
  followers: "Pengikut",
  following: "Mengikuti",
  likes: "Suka",
  videosLabel: "Video",
  member: "MEMBER 5F",
  notMember: "BUKAN MEMBER",
  memberDesc: "Terdeteksi sebagai anggota Five Fail",
  notMemberDesc: "Belum terdeteksi sebagai anggota Five Fail",
} as const;
