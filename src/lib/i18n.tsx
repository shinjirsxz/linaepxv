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
      guide: "Panduan",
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
      ],
      flowTitle: "Alur Seleksi",
      flowDesc: "Tujuh langkah dari verifikasi sampai resmi jadi bagian marga.",
      flowSteps: [
        { title: "Verifikasi Seleksi", desc: "Masuk grup WhatsApp seleksi lalu dapatkan kode OTP." },
        { title: "Syarat Join Five Fail", desc: "Baca & pahami syarat sebelum lanjut." },
        { title: "Pendataan Diri", desc: "Isi data akun TikTok kamu, lalu kami periksa akunnya." },
        { title: "Siapkan Video Verifikasi", desc: "Posting satu video di akun TikTok kamu dengan ketentuan yang diminta." },
        { title: "Kirim Link Video", desc: "Tempel link video yang sudah kamu posting." },
        { title: "AI Memverifikasi Video", desc: "Hashtag dan caption videomu diperiksa otomatis." },
        { title: "Hasil Seleksi", desc: "Kalau lolos, kamu langsung tahu generasimu dan dapat link grup WhatsApp-nya." },
      ],
      footer: "Created By Ciel",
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
