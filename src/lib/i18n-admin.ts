// Teks halaman admin (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const admin = {
  badge: "Tim di balik layar",
  title: "Tim Admin",
  desc: "Tim di balik layar yang menjaga marga tetap solid.",
  count: "admin aktif",
  owner: "Owner",
  genLabel: "3 Generasi",
  verified: "Terverifikasi",
} as const;
