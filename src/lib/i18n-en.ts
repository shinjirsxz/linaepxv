// Kamus bahasa Inggris Five Fail.
//
// File ini SENGAJA tidak diimpor aplikasi: LanguageProvider di i18n.tsx
// saat ini selalu memakai bahasa Indonesia, jadi kamus Inggris hanya
// menambah bundle awal kalau ikut dimuat. Kalau nanti ada tombol ganti
// bahasa, impor { en } dari sini (sebaiknya lazy/dynamic import) dan
// pasang di LanguageProvider.

export const en = {
  nav: {
    home: "Home",
    watch: "Watch",
    generations: "Generations",
    admin: "Admins",
    readme: "About",
    join: "Join",
    leaderboard: "Leaderboard",
    guide: "Guide",
    faq: "FAQ",
    menu: "Menu",
  },
  common: {
    back: "Back",
    members: "members",
    comingSoon: "Coming soon",
    joinNow: "Join Now",
    explore: "Explore",
  },
  home: {
    badge: "Always open for members",
    heroDesc:
      "A clan of anime editors & creators. A place to create, collaborate, and grow together.",
    statsTitle: "Clan Statistics",
    statsDesc: "Member count for each Five Fail generation.",
    gens: [
      {
        title: "Five Fail Gen 1",
        tag: "The elders' gen",
        desc: "The first generation that built the clan.",
      },
      {
        title: "Five Fail Gen 2",
        tag: "The anomaly gen",
        desc: "The second generation for anime, manhwa & manhua creators.",
      },
      {
        title: "Five Fail Gen 3",
        tag: "The newbie gen",
        desc: "Coming soon.",
      },
    ],
    flowTitle: "Selection Flow",
    flowDesc: "Seven steps from verification to officially joining the clan (same as on the Join page).",
    flowSteps: [
      { title: "Selection Verification", desc: "Join the selection WhatsApp group and get your OTP code." },
      { title: "Five Fail Requirements", desc: "Read and understand the requirements before continuing." },
      { title: "Your Details", desc: "Enter your TikTok account details and we'll check the account." },
      { title: "Prepare the Verification Video", desc: "Post one video on your TikTok account following the given rules." },
      { title: "Submit the Video Link", desc: "Paste the link of the video you posted." },
      { title: "AI Verifies the Video", desc: "Your hashtags and caption are checked automatically." },
      { title: "Selection Result", desc: "If you pass, you'll see your generation and get its WhatsApp group link." },
    ],
    footer: "Created By Ciel",
  },
  members: {
    title: "FIVEFAIL Members",
    desc: "Clan members with real TikTok profile data (nickname, avatar, bio, followers) fetched live from TikTok.",
    total: "574 registered creators",
    showing: "Showing {shown} of {total} members",
    searchLabel: "Search members",
    searchPlaceholder: "Search TikTok username…",
    empty: "No members detected yet.",
    emptyDesc: "Members appear here once their name uses the clan tag and they are recorded in attendance.",
    noResults: "No member found with that name.",
    loadFail: "The member list could not be loaded.",
    retry: "Try again",
    loading: "Loading members…",
    rank: "Rank",
    totalAbsen: "Total check-ins",
    streak: "Streak",
    lastAbsen: "Last check-in",
    tag: "Detected tag",
    close: "Close",
    absenCount: "{n} check-ins",
    lookupButton: "Search on TikTok",
    lookupSearching: "Searching TikTok…",
    lookupResult: "TikTok result",
    lookupHint:
      "The member list uses real TikTok data from the roster in site-config. You can also look up any profile: type a @username and press Enter.",
    lookupInvalid: "Invalid TikTok username format.",
    openProfile: "Open TikTok profile",
    bio: "Bio",
  },
  tiktok: {
    hashtagTitle: "Five Fail Hashtags",
    hashtagDesc: "Live data via TikTok",
    views: "Total Views",
    videos: "Total Videos",
    notFound: "Not found",
    loadFail: "Failed to load",
    rateLimit: "Failed to load (rate limit)",
    searchTitle: "Search TikTok Account",
    searchDesc: "Check any TikTok profile by username",
    searchPlaceholder: "tiktok username",
    searchBtn: "Search",
    accountNotFound: "Account not found.",
    searchFail: "Failed to load. Try again.",
    followers: "Followers",
    following: "Following",
    likes: "Likes",
    videosLabel: "Videos",
    member: "5F MEMBER",
    notMember: "NOT A MEMBER",
    memberDesc: "Detected as a Five Fail member",
    notMemberDesc: "Not detected as a Five Fail member yet",
  },
  join: {
    badge: "Open recruitment",
    title: "Join Five Fail",
    desc: "Pick the path that matches your creator type, then grow together with the clan.",
    pathsTitle: "Choose Your Path",
    pathsDesc: "Two different paths - read the descriptions before joining a group.",
    path1: {
      label: "Selection",
      badge: "Selection Required",
      title: "Selection Path",
      audience: "For preset, AMV, L2D, and video edit creators (Gen 1 & Gen 3).",
      desc: "You must go through selection first. You'll be verified, submit a video, and AI will automatically determine your generation based on caption content and follower count.",
      cta: "Start Selection",
    },
    path2: {
      label: "Direct Path",
      badge: "No Selection",
      title: "Direct Path",
      audience: "For anime, manga, manhwa, manhua content creators (Gen 2).",
      desc: "No strict selection needed. Gen 2 is dedicated to anime, manga, manhwa, manhua creators. Join directly with no follower requirements.",
      cta: "Join Directly",
    },
    reqTitle: "General Requirements",
    requirements: [
      { title: "Age 13+", desc: "Must be at least 13 years old." },
      { title: "Active creator", desc: "Presets, AMV, anime edits, manga, or other creative content." },
      { title: "Ready to CN", desc: "Ready to change name & use the clan hashtags." },
    ],
    genReqTitle: "Requirements per Generation",
    genReqDesc:
      "Three generations with different content focuses. AI automatically assigns your generation from your video caption & follower count.",
    genRequirements: [
      {
        gen: "Gen 1",
        subtitle: "Preset & AMV Creator",
        followers: 500,
        note: "Minimum 500 TikTok followers. Selection required. For preset, AMV, L2D, and video edit creators.",
      },
      {
        gen: "Gen 2",
        subtitle: "Anime & Manga Creator",
        followers: 0,
        note: "No follower requirement, no strict selection. For anime, manga, manhwa, and manhua content creators.",
      },
      {
        gen: "Gen 3",
        subtitle: "Preset & AMV Creator (Beginner)",
        followers: 0,
        note: "Same as Gen 1 but no minimum follower requirement. Selection required. For those just starting out with preset/AMV/edit content.",
      },
    ],
    flowTitle: "Selection Flow (Path 1)",
    flow: [
      "Join the selection WhatsApp group.",
      "Introduce yourself & verify your TikTok account.",
      "Submit a short portfolio of your work.",
      "Review by clan admins.",
      "Announcement & onboarding into Five Fail.",
    ],
    ctaTitle: "Ready to join?",
    ctaDesc: "Pick your path and join the group now - admins will guide you through the next steps.",
    readme: "Read About",
  },
  admin: {
    badge: "Behind the scenes",
    title: "Admin Team",
    desc: "The team behind the scenes keeping the clan solid.",
    count: "active admins",
    owner: "Owner",
    genLabel: "3 Generations",
    verified: "Verified",
  },
  gens: {
    title: "Five Fail Generations",
    desc: "Three generations, one clan.",
    items: [
      {
        subtitle: "The Elders",
        body: "The first generation that built the clan's foundation. Many seniors, many lessons.",
      },
      {
        subtitle: "Anomaly",
        body: "The generation of anime, manhwa & manhua creators. Leveling up step by step.",
      },
      { subtitle: "Newbie", body: "Coming soon." },
    ],
  },
  readme: {
    badge: "Clan Guide",
    title: "About - Five Fail",
    intro:
      "Five Fail is a clan of anime editors & creators on TikTok. A place to learn, collaborate on projects, and make new friends.",
    purposeTitle: "Main Goals",
    purposes: [
      "A place to learn anime editing, from beginners to seniors.",
      "Free distribution of member-made presets & resources.",
      "Building the clan's brand through hashtags & collaborative content.",
      "Keeping the Indonesian anime editor ecosystem active & solid.",
    ],
    rolesTitle: "Divisions & Roles",
    roles: [
      {
        title: "Preset Creator",
        desc: "Create Alight Motion, CapCut, and other presets for everyone.",
      },
      {
        title: "Anime Creator",
        desc: "Produce anime edits, AMVs, manga edits, lyric edits. Quality control before publishing to keep the clan feed consistent.",
      },
      {
        title: "Senior Editor",
        desc: "Mentors for new members. Help review edits, give technical feedback, and maintain the clan's output quality.",
      },
      {
        title: "Hashtag & Branding",
        desc: "Consistently use #5fcreator and #5ffamily on every post to keep the clan's engagement growing.",
      },
      {
        title: "Cross-Gen Collaboration",
        desc: "Cross-generation projects, collab edits, mass posts, monthly themed events.",
      },
      {
        title: "Open Recruitment",
        desc: "Always open for new members via the selection path or the direct path.",
      },
    ],
    rulesTitle: "Quick Rules",
    rules: [
      "Respect seniors & fellow members - no toxicity, no drama.",
      "Post content regularly.",
      "Use the clan hashtags on every TikTok upload.",
      "Be ready to CN (change name) following the clan format.",
    ],
    viewGens: "View Generations",
    faqTitle: "FAQ",
    faqCount: "questions",
    faqTeaserTitle: "Have questions?",
    faqTeaserDesc:
      "Answers to the most frequently asked questions are collected on the FAQ page.",
    faqTeaserLink: "View FAQ",
    faqs: [
      {
        q: "What is Five Fail?",
        a: "A clan of anime editors & creators on TikTok. A place to create, collaborate, and grow together in one community.",
      },
      {
        q: "What's the difference between Gen 1, Gen 2, and Gen 3?",
        a: "Gen 1 is for preset, AMV, L2D, and video edit creators with at least 500 followers. Gen 2 is for anime, manga, manhwa, and manhua content creators with no follower requirement. Gen 3 is the same as Gen 1 but with no follower requirement, perfect for beginners.",
      },
      {
        q: "How does AI determine my generation?",
        a: "When you submit your video link in step 4, AI reads the caption automatically. If it contains anime/manga keywords (e.g. 'One Piece', 'anime edit', 'manhwa', etc.) you go into Gen 2. If it contains preset/AMV/edit keywords, you go into Gen 1 or Gen 3 depending on your follower count.",
      },
      {
        q: "Is selection required for all generations?",
        a: "Gen 1 and Gen 3 require selection through the wizard on the /join page. Gen 2 can join directly without strict selection.",
      },
      {
        q: "What are the selection requirements?",
        a: "At least 13 years old, active as a creator, account ready for a change name (CN), and willing to use the official clan hashtags on every video.",
      },
      {
        q: "Is there a follower requirement for Gen 2 and Gen 3?",
        a: "No. Gen 2 and Gen 3 have no follower requirements, so even brand new accounts are welcome. Only Gen 1 requires a minimum of 500 followers.",
      },
      {
        q: "How long does the selection take?",
        a: "The process on the website is fully automatic and takes just minutes. Once you pass, you have 5 minutes to join the WhatsApp group.",
      },
      {
        q: "I make anime content but have 1,000 followers. Which gen am I?",
        a: "Gen 2. Anime/manga content creators always go to Gen 2 regardless of follower count.",
      },
      {
        q: "I make preset content but only have 100 followers. Which gen am I?",
        a: "Gen 3, which is specifically for preset/AMV/edit creators with no minimum follower requirement. Gen 3 is the right path for you.",
      },
      {
        q: "Is there any fee?",
        a: "No. Selection and membership in Five Fail are 100% free.",
      },
      {
        q: "If rejected, can I apply again?",
        a: "Yes. Improve your content/account first, then reapply after at least 7 days.",
      },
      {
        q: "What is change name (CN) and why is it required?",
        a: "CN means changing your TikTok name to match the Five Fail clan format. It's important for clan identity and makes it easy for others to recognize 5F members on TikTok. You must CN within 24 hours of passing.",
      },
      {
        q: "Can I switch generations after joining?",
        a: "Generation changes are decided by admins based on your content growth and follower count. Contact the clan admins for more information.",
      },
    ],
    ctaTitle: "Got the full picture?",
    ctaDesc: "If the goals & rules sound like your vibe, go ahead and apply to join the clan.",
  },
  notFound: {
    title: "Page not found",
    desc: "Looks like you're lost. The page you're looking for has been moved, deleted, or never existed in this clan.",
  },
} as const;
