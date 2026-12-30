import { createContext, useContext, type ReactNode } from "react";

export type Lang = "id" | "en";

// Hanya bahasa Indonesia yang dimuat: LanguageProvider selalu memakai "id".
// Kamus Inggris ada di i18n-en.ts (tidak diimpor) supaya tidak membebani bundle.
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
    members: {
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
    },
    tiktok: {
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
    },
    join: {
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
    },
    admin: {
      badge: "Tim di balik layar",
      title: "Tim Admin",
      desc: "Tim di balik layar yang menjaga marga tetap solid.",
      count: "admin aktif",
      owner: "Owner",
      genLabel: "3 Generasi",
      verified: "Terverifikasi",
    },
    gens: {
      title: "Generasi Five Fail",
      desc: "Tiga generasi, dalam satu marga.",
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
      ],
    },
    readme: {
      badge: "Panduan Marga",
      title: "Tentang - Five Fail",
      intro:
        "Five Fail adalah marga editor & kreator anime di TikTok. Tempat ngumpul untuk belajar, kolaborasi project, dan mendapatkan teman baru.",
      purposeTitle: "Tujuan Utama",
      purposes: [
        "Wadah belajar editing anime untuk pemula sampai senior.",
        "Distribusi preset & resource buatan member secara gratis.",
        "Membangun branding marga lewat hashtag & konten kolaboratif.",
        "Menjaga ekosistem editor anime Indonesia tetap aktif & solid.",
      ],
      rolesTitle: "Divisi & Peran",
      roles: [
        {
          title: "Creator Preset",
          desc: "Bikin preset Alight Motion, CapCut, dan lain-lain untuk semua orang.",
        },
        {
          title: "Creator Anime",
          desc: "Produksi konten edit anime, AMV, manga edit, lyric edit. Quality control sebelum publish biar feed marga konsisten.",
        },
        {
          title: "Editor Senior",
          desc: "Mentor untuk member baru. Bantu review hasil edit, kasih masukan teknis, dan jaga kualitas output marga.",
        },
        {
          title: "Hashtag & Branding",
          desc: "Konsisten pakai #5fcreator dan #5ffamily tiap posting biar engagement marga terus naik.",
        },
        {
          title: "Kolaborasi Antar-Gen",
          desc: "Project bareng lintas generasi, collab edit, mass post, event tema bulanan.",
        },
        {
          title: "Open Recruitment",
          desc: "Selalu buka untuk member baru lewat jalur seleksi maupun jalur langsung.",
        },
      ],
      rulesTitle: "Aturan Singkat",
      rules: [
        "Hormati senior & member lain, no toxic, no drama.",
        "Wajib posting konten secara rutin.",
        "Pakai hashtag marga setiap upload TikTok.",
        "Siap CN (change name) sesuai format marga.",
      ],
      viewGens: "Lihat Generasi",
      faqTitle: "FAQ",
      faqCount: "pertanyaan",
      faqTeaserTitle: "Punya pertanyaan?",
      faqTeaserDesc:
        "Jawaban atas pertanyaan yang paling sering ditanyakan sudah kami kumpulkan di halaman FAQ.",
      faqTeaserLink: "Lihat FAQ",
      faqs: [
        {
          q: "Apa itu Five Fail?",
          a: "Sebuah marga editor & kreator anime di TikTok. Tempat berkarya, kolaborasi, dan bertumbuh bareng dalam satu komunitas.",
        },
        {
          q: "Apa bedanya Gen 1, Gen 2, dan Gen 3?",
          a: "Gen 1 khusus creator preset, AMV, L2D, dan edit video dengan minimal 500 followers. Gen 2 khusus creator konten anime, manga, manhwa, dan manhua tanpa syarat followers. Gen 3 sama seperti Gen 1 tapi bebas followers, cocok untuk yang baru mulai.",
        },
        {
          q: "Bagaimana AI menentukan generasi saya?",
          a: "Saat kamu submit link video di step 4, AI membaca caption video secara otomatis. Kalau caption mengandung kata kunci anime/manga (misalnya 'One Piece', 'anime edit', 'manhwa', dll) maka kamu masuk Gen 2. Kalau mengandung kata kunci preset/AMV/edit, kamu masuk Gen 1 atau Gen 3 tergantung jumlah followers.",
        },
        {
          q: "Apakah wajib seleksi untuk semua gen?",
          a: "Gen 1 dan Gen 3 wajib seleksi lewat wizard di halaman /join. Gen 2 bisa langsung bergabung tanpa seleksi ketat, cukup ikuti jalur langsung.",
        },
        {
          q: "Apa saja syarat seleksi?",
          a: "Minimal usia 13 tahun, aktif sebagai creator, akun siap change name (CN), dan bersedia memakai hashtag resmi marga di setiap video.",
        },
        {
          q: "Apakah ada syarat followers untuk Gen 2 dan Gen 3?",
          a: "Tidak ada. Gen 2 dan Gen 3 bebas followers, bahkan akun baru pun bisa masuk. Hanya Gen 1 yang mensyaratkan minimal 500 followers.",
        },
        {
          q: "Berapa lama proses seleksinya?",
          a: "Proses di website berlangsung otomatis dalam hitungan menit. Setelah lolos, kamu punya batas waktu 5 menit untuk langsung join grup WhatsApp.",
        },
        {
          q: "Saya creator anime tapi punya 1.000 followers, masuk Gen berapa?",
          a: "Masuk Gen 2. Konten anime/manga selalu diprioritaskan untuk Gen 2 tanpa melihat jumlah followers.",
        },
        {
          q: "Saya creator preset tapi followers masih 100, masuk Gen berapa?",
          a: "Masuk Gen 3, khusus creator preset/AMV/edit tanpa syarat followers minimal. Gen 3 adalah jalur masuk yang tepat untuk kamu.",
        },
        {
          q: "Apakah ada biaya?",
          a: "Tidak. Seleksi dan keanggotaan Five Fail 100% gratis.",
        },
        {
          q: "Kalau ditolak, boleh mendaftar lagi?",
          a: "Boleh. Perbaiki dulu konten/akun lalu daftar ulang setelah jeda minimal 7 hari.",
        },
        {
          q: "Apa itu change name (CN) dan kenapa wajib?",
          a: "CN adalah mengganti nama TikTok sesuai format marga Five Fail. Ini penting untuk identitas marga dan memudahkan orang mengenali member 5F di TikTok. Kamu wajib CN maksimal 1x24 jam setelah dinyatakan lolos.",
        },
        {
          q: "Apakah saya bisa pindah generasi setelah bergabung?",
          a: "Perpindahan gen diputuskan oleh admin berdasarkan perkembangan konten dan followers kamu. Hubungi admin marga untuk informasi lebih lanjut.",
        },
      ],
      ctaTitle: "Sudah paham semuanya?",
      ctaDesc: "Kalau sudah cocok sama tujuan & aturannya, langsung aja gas daftar jadi bagian dari marga.",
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
