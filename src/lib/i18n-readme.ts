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
  vision: "Menyatukan para konten creator untuk berkembang dan berkarya bersama hingga memiliki nama. Saling dukung, saling belajar, dan tetap solid lintas generasi.",
  benefitsTitle: "Keuntungan",
  benefits: [
    { title: "Teman", desc: "Kenal dan akrab dengan sesama creator, jadi punya tempat ngobrol dan saling dukung." },
    { title: "Pengalaman", desc: "Berkarya bersama hingga memiliki nama, sambil belajar dari para senior." },
    { title: "Pacar, mungkin?", desc: "Tidak dijamin, tapi siapa yang tahu akan mendapatkannya di situ." },
    { title: "Preset Gratis", desc: "Dapat preset dan resource buatan member tanpa bayar." },
    { title: "Ilmu Editing", desc: "Bisa tanya-tanya dan minta masukan supaya hasil editmu makin bagus." },
    { title: "Partner Collab", desc: "Ada teman buat collab edit, mass post, dan project bareng." },
    { title: "Nama Dikenal", desc: "Pakai CN dan hashtag marga bikin karyamu lebih gampang dikenali." },
    { title: "Leaderboard Absen", desc: "Rajin absen di grup, namamu bisa nangkring di peringkat atas." },
    { title: "Seru-seruan", desc: "Admin dan membernya asik, grupnya gak bikin bosen." },
  ],
  purposeTitle: "Tujuan Utama",
  purposes: [
    "Wadah belajar editing anime, dari *pemula* sampai *senior*.",
    "Bagi-bagi preset & resource buatan member secara *gratis*.",
    "Bangun branding marga lewat hashtag & konten kolaborasi.",
    "Jaga ekosistem editor anime Indonesia tetap aktif & solid.",
    "Jadi tempat *nambah relasi* sesama editor & kreator.",
    "Bantu member baru biar makin *percaya diri* posting karya.",
  ],
  rolesTitle: "Divisi & Peran",
  roles: [
    { title: "Creator Preset", desc: "Bikin preset Alight Motion, CapCut, dan lain-lain buat semua orang." },
    { title: "Creator Anime", desc: "Produksi konten edit anime, AMV, manga edit, dan lyric edit.\nCek kualitas dulu sebelum publish biar feed marga konsisten." },
    { title: "Editor Senior", desc: "Mentor buat member baru. Bantu review hasil edit, kasih masukan teknis, dan jaga kualitas karya marga." },
    { title: "Hashtag & Branding", desc: "Konsisten pakai *#5fcreator* dan *#5ffamily* tiap posting biar engagement marga terus naik." },
    { title: "Kolaborasi Antar-Gen", desc: "Project bareng lintas generasi: collab edit, mass post, dan event tema bulanan." },
    { title: "Open Recruitment", desc: "Selalu buka buat member baru lewat grup seleksi." },
  ],
  rulesTitle: "Aturan Singkat",
  rules: [
    "Hormati senior & member lain. *No toxic, no drama.*",
    "Wajib posting konten secara rutin.",
    "Pakai hashtag marga setiap upload TikTok.",
    "Siap CN (Change Name) sesuai format marga.",
  ],
  viewGens: "Lihat Generasi",
  faqTeaserLink: "Lihat FAQ",

  // ── Halaman FAQ ── tulis *teks* untuk huruf tebal
  faqTitle: "FAQ - Five Fail",
  faqIntro:
    "Jawaban buat pertanyaan yang paling sering ditanyain. Kalo belum ketemu jawabannya, tanya aja di grup seleksi.",
  faqSections: [
    {
      title: "Tentang Five Fail",
      items: [
        {
          q: "Apa itu Five Fail?",
          a: ["Five Fail (5F) adalah marga editor & kreator anime di TikTok.\nTempat buat berkarya, kolaborasi, dan bertumbuh bareng dalam satu komunitas."],
        },
        {
          q: "Apakah ada biaya?",
          a: ["Tidak ada. 100% GRATIS.\nSeleksi dan keanggotaan Five Fail tidak dipungut biaya apapun."],
        },
      ],
    },
    {
      title: "Generasi",
      items: [
        {
          q: "Apa bedanya Gen 1, Gen 2, dan Gen 3?",
          a: [
            {
              ul: [
                "*Gen 1:* Khusus creator preset, AMV, L2D, dan edit video. Syarat minimal 500 followers.",
                "*Gen 2:* Khusus creator konten anime, manga, manhwa, dan manhua. Maksimal 500 followers.",
                "*Gen 3:* Sama seperti Gen 1 (preset / AMV / edit), tapi bebas followers. Cocok buat yang baru mulai.",
              ],
            },
          ],
        },
        {
          q: "Bagaimana generasi saya ditentukan?",
          a: [
            "Dilihat dari 2 hal: jenis konten + jumlah followers.",
            {
              ul: [
                "Konten anime / manga / manhwa / manhua + maksimal 500 followers = *Gen 2*",
                "Konten preset / AMV / edit + 500 followers ke atas = *Gen 1*",
                "Konten preset / AMV / edit + di bawah 500 followers = *Gen 3*",
              ],
            },
          ],
        },
        {
          q: "Saya creator anime tapi punya 1.000 followers, masuk Gen berapa?",
          a: ["Belum bisa masuk *Gen 2*, karena Gen 2 maksimal 500 followers.\nTanya admin di grup seleksi buat arahan selanjutnya."],
        },
        {
          q: "Saya creator preset tapi followers masih 100, masuk Gen berapa?",
          a: ["Masuk *Gen 3*.\nGen 3 memang jalur buat creator preset / AMV / edit yang belum 500 followers."],
        },
        {
          q: "Apakah saya bisa pindah generasi setelah bergabung?",
          a: ["Bisa, tapi diputuskan oleh admin.\nHubungi admin marga kalau konten dan followers kamu udah berkembang."],
        },
      ],
    },
    {
      title: "Seleksi & Pendaftaran",
      items: [
        {
          q: "Apakah wajib seleksi untuk semua gen?",
          a: ["Ya, wajib.\nSemua generasi masuk lewat grup seleksi. Link-nya ada di halaman *Join*."],
        },
        {
          q: "Apa saja syarat seleksi?",
          a: [
            {
              ol: [
                "Minimal usia 13 tahun",
                "Aktif sebagai creator",
                "Akun siap Change Name (CN)",
                "Bersedia memakai hashtag resmi marga di setiap video",
              ],
            },
          ],
        },
        {
          q: "Apakah ada syarat followers untuk Gen 2 dan Gen 3?",
          a: ["*Gen 2:* maksimal 500 followers.\n*Gen 3:* bebas followers.\nAkun baru pun bisa daftar. Hanya Gen 1 yang wajib minimal 500 followers."],
        },
        {
          q: "Berapa lama proses seleksinya?",
          a: ["Tergantung antrean dan admin yang sedang aktif.\nIkuti arahan di grup seleksi biar prosesnya cepet."],
        },
        {
          q: "Kalau ditolak, boleh daftar lagi?",
          a: ["Boleh.\nPerbaiki dulu konten / akun kamu, lalu daftar ulang setelah jeda minimal *7 hari*."],
        },
      ],
    },
    {
      title: "Hashtag & Absen",
      items: [
        {
          q: "Hashtag apa yang dipakai?",
          a: ["Pakai *#5fcreator* dan *#5ffamily* tiap posting biar engagement marga terus naik."],
        },
        {
          q: "Bagaimana cara absen?",
          a: ["Ketik *.absen* di grup WhatsApp.\nPeringkatnya bisa dilihat di halaman *Leaderboard*."],
        },
        {
          q: "Kenapa nama saya hilang dari leaderboard?",
          a: ["Yang tidak absen lebih dari *7 hari* disembunyikan dulu.\nAbsen lagi, nama kamu muncul kembali."],
        },
      ],
    },
    {
      title: "Setelah Lolos",
      items: [
        {
          q: "Apa itu Change Name (CN) dan kenapa wajib?",
          a: [
            "CN adalah mengganti nama TikTok sesuai format marga Five Fail.",
            "Tujuannya biar identitas marga jelas dan orang gampang ngenalin member 5F di TikTok.",
          ],
        },
        { q: "Kapan harus CN?", a: ["Maksimal *1x24 jam* setelah dinyatakan lolos."] },
      ],
    },
  ],
} as const;
