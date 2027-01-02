// Teks halaman hashtag & pencarian TikTok (bahasa Indonesia).
//
// Dipisah dari i18n.tsx supaya hanya dimuat bersama chunk halaman yang
// memakainya, bukan di bundle awal beranda. Kamus inti (nav/common/home/
// notFound) tetap di i18n.tsx.

export const tiktok = {
  hashtagTitle: "Hashtag Five Fail",
  hashtagDesc: "Live data via TikTok",
  views: "Views",
  videos: "Videos",
  notFound: "Not found",
  loadFail: "Failed to load",
  rateLimit: "Failed to load (rate limit)",
  searchTitle: "Search TikTok Account",
  searchDesc: "Check a TikTok profile by username",
  searchPlaceholder: "tiktok username",
  searchBtn: "Search",
  accountNotFound: "Account not found.",
  searchFail: "Failed to load. Try again.",
  followers: "Followers",
  following: "Following",
  likes: "Likes",
  videosLabel: "Video",
  member: "MEMBER 5F",
  notMember: "NOT A MEMBER",
  memberDesc: "Detected as a Five Fail member",
  notMemberDesc: "Not detected as a Five Fail member",
} as const;
