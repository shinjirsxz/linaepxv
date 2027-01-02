// About/FAQ page text.
export const readme = {
  badge: "Clan Guide",
  title: "About - Five Fail",
  intro: "Five Fail is an anime editor and creator clan on TikTok. A place to learn, collaborate on projects and make new friends.",
  visionTitle: "Vision",
  vision: "Bringing content creators together to grow, create and make a name for themselves.",
  benefitsTitle: "Benefits",
  benefits: [
    { title: "Friends", desc: "Get to know and bond with fellow creators." },
    { title: "Experience", desc: "Create together until you make a name for yourself." },
    { title: "Find my love story", desc: "Probably, yes" },
  ],
  purposeTitle: "Main Goals",
  purposes: [
    "A place to learn anime editing, from *beginner* to *senior*.",
    "Share member-made presets and resources for *free*.",
    "Build the clan brand through hashtags and collab content.",
    "Keep the Indonesian anime editor scene active and united.",
  ],
  rolesTitle: "Divisions & Roles",
  roles: [
    { title: "Preset Creator", desc: "Makes Alight Motion, CapCut and other presets for everyone." },
    { title: "Anime Creator", desc: "Produces anime edits, AMVs, manga edits and lyric edits.\nCheck quality before publishing so the clan feed stays consistent." },
    { title: "Senior Editor", desc: "Mentors new members, reviews edits, gives technical feedback and guards the clan's quality." },
    { title: "Hashtag & Branding", desc: "Use *#5fcreator* and *#5ffamily* on every post to keep clan engagement rising." },
    { title: "Cross-Gen Collabs", desc: "Projects across generations: collab edits, mass posts and monthly themed events." },
    { title: "Open Recruitment", desc: "Always open to new members through the selection group." },
  ],
  rulesTitle: "Quick Rules",
  rules: [
    "Respect seniors and other members. *No toxic, no drama.*",
    "Post content regularly.",
    "Use the clan hashtag on every TikTok upload.",
    "Be ready to CN (Change Name) to the clan format.",
  ],
  viewGens: "View Generations",
  faqTeaserLink: "View FAQ",
  faqTitle: "FAQ - Five Fail",
  faqIntro: "Answers to the most common questions. Can't find yours? Ask in the selection group.",
  faqSections: [
    { title: "About Five Fail", items: [
      { q: "What is Five Fail?", a: ["Five Fail (5F) is an anime editor and creator clan on TikTok.\nA place to create, collaborate and grow together in one community."] },
      { q: "Is there a fee?", a: ["No. It's 100% FREE.\nSelection and membership cost nothing."] },
    ] },
    { title: "Generations", items: [
      { q: "What's the difference between Gen 1, Gen 2 and Gen 3?", a: [{ ul: [
        "*Gen 1:* Preset, AMV, L2D and video edit creators. At least 500 followers.",
        "*Gen 2:* Anime, manga, manhwa and manhua content creators. Up to 500 followers.",
        "*Gen 3:* Same as Gen 1 (preset / AMV / edit), with no follower requirement. Great for beginners.",
        "*Gen 4:* Opening soon. Admins will announce the requirements.",
      ] }] },
      { q: "How is my generation decided?", a: ["By two things: content type and follower count.", { ul: [
        "Anime - manga - manhwa - manhua content + up to 500 followers = *Gen 2*",
        "Preset - AMV - edit content + 500 followers or more = *Gen 1*",
        "Preset - AMV - edit content + under 500 followers = *Gen 3*",
      ] }] },
      { q: "I'm an anime creator with 1,000 followers. Which Gen?", a: ["You can't join *Gen 2* because it allows up to 500 followers.\nAsk an admin in the selection group what to do next."] },
      { q: "I'm a preset creator with only 100 followers. Which Gen?", a: ["*Gen 3*.\nIt's the path for preset / AMV / edit creators under 500 followers."] },
      { q: "Can I switch generations after joining?", a: ["Yes, but admins decide.\nContact a clan admin once your content and followers have grown."] },
    ] },
    { title: "Selection & Registration", items: [
      { q: "Is selection required for every gen?", a: ["Yes.\nEvery generation joins through the selection group. The link is on the *Join* page."] },
      { q: "What are the requirements?", a: [{ ol: ["At least 13 years old", "Active as a creator", "Account ready to Change Name (CN)", "Willing to use the official clan hashtag on every video"] }] },
      { q: "Is there a follower requirement for Gen 2 and Gen 3?", a: ["*Gen 2:* up to 500 followers.\n*Gen 3:* any number.\nNew accounts can apply. Only Gen 1 requires at least 500 followers."] },
      { q: "How long does selection take?", a: ["It depends on the queue and active admins.\nFollow the instructions in the selection group to speed it up."] },
      { q: "If I'm rejected, can I apply again?", a: ["Yes.\nImprove your content / account, then reapply after at least *7 days*."] },
    ] },
    { title: "After You Pass", items: [
      { q: "What is Change Name (CN) and why is it required?", a: ["CN means changing your TikTok name to the Five Fail clan format.", "It makes the clan identity clear and 5F members easy to recognize on TikTok."] },
      { q: "When do I have to CN?", a: ["Within *24 hours* of passing."] },
    ] },
  ],
} as const;
