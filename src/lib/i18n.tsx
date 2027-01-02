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
      home: "Home",
      watch: "Watch",
      generations: "Generations",
      admin: "Admin",
      readme: "About",
      join: "Join",
      leaderboard: "Leaderboard",
      faq: "FAQ",
      menu: "Menu",
    },
    common: {
      back: "Back",
      members: "member",
      comingSoon: "Coming soon",
      joinNow: "Join Now",
      explore: "Explore",
    },
    home: {
      badge: "Always open",
      heroDesc:
        "An anime editor and creator clan. A place to create, collaborate and grow together.",
      statsTitle: "Clan Stats",
      statsDesc: "Members in each Five Fail generation.",
      gens: [
        {
          title: "Five Fail Gen 1",
          tag: "The veterans",
          desc: "The first generation that built the clan.",
        },
        {
          title: "Five Fail Gen 2",
          tag: "The anomalies",
          desc: "The second generation, for anime, manhwa and manhua creators.",
        },
        {
          title: "Five Fail Gen 3",
          tag: "The newbies",
          desc: "Open to new members.",
        },
        {
          title: "Five Fail Gen 4",
          tag: "The new gen",
          desc: "Opening soon.",
        },
      ],
      flowTitle: "Selection Process",
      flowDesc: "Four steps to officially join the clan.",
      flowSteps: [
        { title: "Open the Join Page", desc: "Tap the Selection Group link." },
        { title: "Enter the Group", desc: "Read the group description, introduce yourself and follow the admins." },
        { title: "Prepare Your Account & Work", desc: "Add the clan tag to your TikTok name and prepare a video with the clan hashtag." },
        { title: "Join the Clan", desc: "An admin places you in the right Gen." },
      ],
      footer: "Made by Ciel",
    },
    notFound: {
      title: "Page not found",
      desc: "Looks like you're lost. This page was moved, deleted or never existed in this clan.",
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
