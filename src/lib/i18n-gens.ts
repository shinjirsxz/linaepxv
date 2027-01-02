// Teks halaman Generasi (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const gens = {
  title: "Generasi Five Fail",
  desc: "Empat generasi, dalam satu marga.",
  items: [
    {
      subtitle: "Gen para sepuh - isinya sepuh semua jirs 😂",
      body: "Generasi pertama yang membangun fondasi marga. Banyak senior, banyak pelajaran.",
    },
    {
      subtitle: "Gen karbit - full karbit ck 😣",
      body: "Generasi creator anime, manhwa, & manhua. Lagi naik level pelan-pelan.",
    },
    { subtitle: "Gen sider - full sider 😔", body: "Generasi sider 🤭" },
    { subtitle: "Gen anomali - isinya orang stress semua 😂", body: "Generasi creator anime, manhwa, & manhua, lagi naik pelan-pelan" },
  ],
} as const;
