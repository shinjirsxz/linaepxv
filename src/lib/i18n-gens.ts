// Teks halaman Generasi (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const gens = {
  title: "Five Fail Generations",
  desc: "Four generations, one clan.",
  items: [
    {
      subtitle: "Veteran gen, nothing but legends 😂",
      body: "The first generation that laid the foundation. Lots of seniors, lots to learn.",
    },
    {
      subtitle: "Fast-track gen, all fast-tracked 😣",
      body: "Anime, manhwa and manhua creators, levelling up step by step.",
    },
    { subtitle: "Silent gen, all lurkers 😔", body: "The lurker generation 🤭" },
    { subtitle: "Anomaly Gen", body: "Anime, manhwa and manhua creators." },
  ],
} as const;
