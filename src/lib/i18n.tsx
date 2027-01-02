import { createContext, useContext, type ReactNode } from "react";

export type Lang = "id" | "en";

// Kamus inti bahasa Indonesia: hanya bagian yang dipakai semua halaman
// (nav/common/home/notFound). Teks per halaman ada di i18n-join.ts,
// i18n-readme.ts, i18n-gens.ts, i18n-tiktok.ts, i18n-members.ts, dan
// i18n-admin.ts, diimpor langsung oleh halaman/komponen yang memakainya
// supaya tidak ikut bundle awal beranda. Kamus Inggris ada di i18n-en.ts
// (tidak diimpor): LanguageProvider selalu memakai "id".
const dictionaries = {
  id: {
    nav: {
      home: "Beranda",
      watch: "Nonton",
      generations: "Generasi",
      admin: "Admin",
      readme: "Tentang",
      join: "Join",
      leaderboard: "Leaderboard",
      faq: "FAQ",
      menu: "Menu",
    },
    common: {
      back: "Kembali",
      members: "member",
      comingSoon: "Coming soon",
      joinNow: "Join Sekarang",
      explore: "Jelajahi",
    },
    home: {
      badge: "Selalu open member",
      heroDesc:
        "Marga editor & kreator anime. Tempatnya berkarya, berkolaborasi, dan bertumbuh bareng.",
      statsTitle: "Statistik Marga",
      statsDesc: "Jumlah member tiap generasi Five Fail.",
      gens: [
        {
          title: "Five Fail Gen 1",
          tag: "Gen para sepuh",
          desc: "Generasi pertama yang membangun marga.",
        },
        {
          title: "Five Fail Gen 2",
          tag: "Gen anomali",
          desc: "Generasi kedua untuk calon member creator anime, manhwa, & manhua.",
        },
        {
          title: "Five Fail Gen 3",
          tag: "Gen newbie",
          desc: "Open Member.",
        },
        {
          title: "Five Fail Gen 4",
          tag: "Gen baru",
          desc: "Segera dibuka.",
        },
      ],
      flowTitle: "Alur Seleksi",
      flowDesc: "Empat langkah untuk resmi jadi bagian marga.",
      flowSteps: [
        { title: "Buka Halaman Join", desc: "Klik link Grup Seleksi." },
        { title: "Masuk Grup", desc: "Baca deskripsi grup, kenalkan diri, lalu ikuti arahan admin." },
        { title: "Siapkan Akun & Karya", desc: "Pasang tag marga di nama TikTok dan siapkan video dengan hashtag marga." },
        { title: "Gabung Marga", desc: "Admin mengarahkan kamu ke Gen yang sesuai." },
      ],
      footer: "Dibuat oleh Ciel",
    },
    notFound: {
      title: "Halaman tidak ditemukan",
      desc: "Sepertinya kamu nyasar. Halaman yang kamu tuju sudah dipindah, dihapus, atau memang belum pernah ada di marga ini.",
    },
  },
} as const;
export type Dict = (typeof dictionaries)["id"];

type I18nContextValue = {
  lang: Lang;
  t: Dict;
};

const I18nContext = createContext<I18nContextValue>({
  lang: "id",
  t: dictionaries.id,
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  return (
    <I18nContext.Provider value={{ lang: "id", t: dictionaries.id as Dict }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  return useContext(I18nContext);
        }
