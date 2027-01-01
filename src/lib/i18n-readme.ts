// Teks halaman Tentang/FAQ (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const readme = {
  badge: "Panduan Marga",
  title: "Tentang - Five Fail",
  intro:
    "Five Fail adalah marga editor & kreator anime di TikTok. Tempat ngumpul untuk belajar, kolaborasi project, dan mendapatkan teman baru.",
  visionTitle: "Visi",
  vision: "Menyatukan para konten creator untuk berkembang dan berkarya bersama hingga memiliki nama.",
  benefitsTitle: "Keuntungan",
  benefits: [
    { title: "Teman", desc: "Kenal dan akrab dengan sesama creator." },
    { title: "Pengalaman", desc: "Berkarya bersama hingga memiliki nama." },
    { title: "Pacar, mungkin?", desc: "Tidak dijamin, tapi siapa tahu." },
  ],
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
      desc: "Selalu buka untuk member baru lewat grup seleksi.",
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
      q: "Bagaimana generasi saya ditentukan?",
      a: "Dari jenis konten dan jumlah followers. Creator anime/manga masuk Gen 2. Creator preset/AMV/edit masuk Gen 1 (500+ followers) atau Gen 3 (di bawah 500 followers).",
    },
    {
      q: "Apakah wajib seleksi untuk semua gen?",
      a: "Ya. Semua generasi masuk lewat grup seleksi. Linknya ada di halaman Join.",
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
      a: "Tergantung antrean dan admin yang sedang aktif. Ikuti arahan di grup seleksi.",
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
} as const;
