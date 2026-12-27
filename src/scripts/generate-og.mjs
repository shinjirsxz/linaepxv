// Membuat ulang gambar OG (1200x630, gaya terminal) dari src/lib/og-pages.json
//   npm i -D playwright @fontsource/jetbrains-mono
//   npx playwright install chromium
//   node scripts/generate-og.mjs
import { readFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { chromium } from "playwright";

const require = createRequire(import.meta.url);
const root = new URL("../", import.meta.url);
const DOMAIN = "fivepail.my.id";

const fonts = [400, 700].map((w) => {
  const file = require.resolve(`@fontsource/jetbrains-mono/files/jetbrains-mono-latin-${w}-normal.woff2`);
  return `@font-face{font-family:'Mono';font-weight:${w};src:url(data:font/woff2;base64,${readFileSync(file).toString("base64")})}`;
}).join("");

// Baris tambahan per halaman (samakan angka member dengan GEN_MEMBER_COUNTS di site-config.ts)
const EXTRA = {
  home: { member: 519, generasi: 3, is_open: true },
  generations: { gen_1: 326, gen_2: 90, gen_3: 103 },
  join: { is_open: true, hashtag: "#5fcreator" },
  panduan: { otp_berlaku: "5 menit", hashtag: "#5fcreator" },
  readme: { type: "marga", platform: "TikTok" },
  faq: { type: "faq", platform: "TikTok" },
  leaderboard: { perintah: ".absen", live: true },
  system: { server: "Five Fail", is_online: true },
  notfound: { found: false },
};

const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const key = (k) => `<span class="k">"${k}"</span>: `;
const value = (v) =>
  typeof v === "number" ? `<span class="n">${v}</span>`
  : typeof v === "boolean" ? `<span class="b">${v}</span>`
  : `<span class="s">"${esc(v)}"</span>`;

function html(page) {
  const error = page.slug === "notfound";
  const path = page.path === "/$" ? "/404" : page.path;
  const fields = Object.entries({
    title: page.slug === "home" ? "Five Fail Family" : page.title.replace(/\n/g, " "),
    info: page.subtitle,
    ...EXTRA[page.slug],
  });
  const lines = [
    "{",
    `  ${key("page")}{`,
    ...fields.map(([k, v], i) => `    ${key(k)}${value(v)}${i < fields.length - 1 ? "," : ""}`),
    "  },",
    `  ${key("status")}${value(error ? "not_found" : "success")}`,
    "}",
  ];
  return `<!doctype html><meta charset="utf-8"><style>${fonts}
*{margin:0;padding:0;box-sizing:border-box}
body{width:1200px;height:630px;background:#0a0a0c;color:#d4d4d8;font-family:Mono;padding:26px;font-variant-ligatures:none}
.win{height:100%;border:2px solid #26262b;background:#0e0e11;display:flex;flex-direction:column}
.bar{display:flex;align-items:center;justify-content:space-between;padding:0 28px;border-bottom:2px solid #222227;flex:none}
.head{height:66px;background:#141417;color:#a1a1aa;font-size:24px}
.exit{font-weight:700;color:${error ? "#f87171" : "#22c55e"}}
.cmd{height:66px;font-size:24px;justify-content:flex-start;gap:16px;color:#e4e4e7}
.cmd i{font-style:normal;color:#71717a}
.code{flex:1;display:flex;flex-direction:column;justify-content:center;font-size:27px;line-height:40px}
.row{display:flex;white-space:pre}
.ln{width:96px;padding-right:28px;text-align:right;color:#46464f;flex:none}
.k{color:#93c5fd}.s{color:#86efac}.b{color:#f87171}.n{color:#fcd34d}</style>
<div class="win">
<div class="bar head"><span>fivefail.page("${page.slug}")</span><span class="exit">EXIT ${error ? 1 : 0}</span></div>
<div class="bar cmd"><i>$</i><span>curl https://${DOMAIN}${path === "/" ? "" : path}</span></div>
<div class="code">${lines.map((l, i) => `<div class="row"><span class="ln">${i + 1}</span><span class="txt">${l}</span></div>`).join("")}</div>
</div>`;
}

const pages = JSON.parse(readFileSync(new URL("src/lib/og-pages.json", root), "utf8"));
mkdirSync(new URL("public/og/", root), { recursive: true });
const browser = await chromium.launch();
const tab = await browser.newPage({ viewport: { width: 1200, height: 630 } });
for (const page of pages) {
  await tab.setContent(html(page));
  await tab.evaluate(async () => {
    await document.fonts.ready;
    // Kecilkan font kalau ada baris yang kepanjangan
    const code = document.querySelector(".code");
    let size = 27;
    const tooWide = () => [...code.querySelectorAll(".txt")].some((t) => t.offsetWidth > 1020);
    while (tooWide() && size > 18) code.style.fontSize = `${--size}px`;
  });
  await tab.screenshot({ path: new URL(`public/og/${page.slug}.jpg`, root).pathname, type: "jpeg", quality: 90 });
  console.log("ok", page.slug);
}
await browser.close();
