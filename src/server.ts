import "./lib/error-capture";

import { consumeLastCapturedError } from "./lib/error-capture";
import { renderErrorPage } from "./lib/error-page";
import { isBypassPath, isMaintenance, msUntilOnline } from "./lib/maintenance";
import { renderMaintenancePage } from "./lib/maintenance-page";
// CSS utama sebagai string, HANYA di bundle server (file ini tidak pernah
// masuk bundle client). Dipakai inlineCss() di bawah.
import appCss from "./styles.css?inline";

type ServerEntry = {
  fetch: (request: Request, env: unknown, ctx: unknown) => Promise<Response> | Response;
};

let serverEntryPromise: Promise<ServerEntry> | undefined;

async function getServerEntry(): Promise<ServerEntry> {
  if (!serverEntryPromise) {
    serverEntryPromise = import("@tanstack/react-start/server-entry").then(
      (m) => (m.default ?? m) as ServerEntry,
    );
  }
  return serverEntryPromise;
}

// h3 swallows in-handler throws into a normal 500 Response with body
// {"unhandled":true,"message":"HTTPError"} — try/catch alone never fires for those.
async function normalizeCatastrophicSsrResponse(response: Response): Promise<Response> {
  if (response.status < 500) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("application/json")) return response;

  const body = await response.clone().text();
  if (!isH3SwallowedErrorBody(body)) return response;

  console.error(consumeLastCapturedError() ?? new Error(`h3 swallowed SSR error: ${body}`));
  return new Response(renderErrorPage(), {
    status: 500,
    headers: { "content-type": "text/html; charset=utf-8" },
  });
}

/**
 * Inline CSS utama ke HTML: ganti <link rel="stylesheet" href="...styles...css">
 * dari head root route dengan <style> berisi CSS yang sama.
 *
 * Alasan: audit PageSpeed menandai file CSS (±16,8 KiB) sebagai permintaan
 * render-blocking dan rantai HTML -> CSS. Dengan inline, render pertama
 * tidak menunggu round-trip kedua; total byte muatan pertama sama (CSS
 * pindah ke HTML terkompresi), dan navigasi antar halaman adalah SPA
 * sehingga CSS tidak dimuat ulang. File CSS-nya sendiri tetap terbit di
 * /assets untuk kebutuhan lain.
 *
 * Hanya respons HTML 200 yang diubah; API/server function/maintenance/
 * halaman error tidak disentuh. Kalau pola link tidak ditemukan (mis.
 * format head berubah), HTML dikirim apa adanya.
 */
const STYLESHEET_LINK =
  /<link[^>]*rel="stylesheet"[^>]*href="[^"]*(?:assets\/styles-[^"]*|\/src\/styles\.css)[^"]*"[^>]*\/?>/;

/**
 * Tunda hydration di halaman konten: HTML SSR sudah lengkap, jadi bundle
 * JS awal (±120 KiB, isinya sebagian besar framework React/TanStack yang
 * tidak semua tereksekusi saat halaman dibuka — itu sisa audit "unused
 * JavaScript" ±52 KiB) baru dimuat saat pengunjung pertama kali scroll/
 * sentuh/klik/ketik, atau setelah 10 detik kalau diam saja. Pengunjung
 * yang cuma membaca lalu pergi tidak mengunduh JS sama sekali; tautan
 * tetap bekerja sebagai navigasi biasa sebelum JS termuat.
 *
 * Konsekuensi yang disengaja: animasi, penghitung, section lazy
 * (leaderboard/hashtag), dan popup pengumuman baru hidup setelah JS
 * termuat — popup jadi muncul setelah interaksi pertama (atau ±10 detik
 * + jeda popupnya). Halaman interaktif (/join, /leaderboard) TIDAK
 * ditunda supaya form tidak balapan dengan hydration.
 *
 * Cara kerja: tag <script type="module" src="/assets/index-*.js"> diganti
 * loader inline kecil, dan <link rel="modulepreload"> dibuang (kalau
 * tidak, browser tetap mengunduh JS-nya duluan). Kalau pola script tidak
 * ditemukan, HTML dikirim apa adanya.
 */
const DEFER_PATHS = new Set(["/", "/generations", "/panduan", "/faq", "/tentang", "/readme"]);
const MODULE_SCRIPT = /<script type="module"[^>]*src="(\/assets\/index-[^"]+\.js)"[^>]*><\/script>/;
const MODULE_PRELOAD = /<link rel="modulepreload"[^>]*\/?>/g;

function deferHydration(html: string, pathname: string): string {
  if (!DEFER_PATHS.has(pathname)) return html;
  const match = html.match(MODULE_SCRIPT);
  if (!match) return html;
  const src = match[1];
  const loader =
    `<script>(function(){var done=false;function load(){if(done)return;done=true;` +
    `evs.forEach(function(e){removeEventListener(e,load)});` +
    `var s=document.createElement("script");s.type="module";s.src=${JSON.stringify(src)};` +
    `document.body.appendChild(s);}` +
    `var evs=["pointerdown","touchstart","keydown","scroll","wheel","focusin"];` +
    `evs.forEach(function(e){addEventListener(e,load,{passive:true,once:true})});` +
    `setTimeout(load,10000);})();</script>`;
  return html.replace(MODULE_PRELOAD, "").replace(MODULE_SCRIPT, loader);
}

async function inlineCss(response: Response, pathname: string): Promise<Response> {
  if (response.status !== 200) return response;
  const contentType = response.headers.get("content-type") ?? "";
  if (!contentType.includes("text/html")) return response;
  const html = deferHydration(await response.text(), pathname);
  const css = appCss.replace(/<\/style/gi, "<\\/style");
  // Head root route tidak lagi mendaftarkan link stylesheet (supaya client
  // tidak menambahkannya lagi setelah hydration), jadi <style> disisipkan
  // sebelum </head>. Kalau suatu saat link stylesheet muncul lagi, link itu
  // yang diganti supaya tidak dobel.
  const inlined = STYLESHEET_LINK.test(html)
    ? html.replace(STYLESHEET_LINK, `<style>${css}</style>`)
    : html.replace("</head>", `<style>${css}</style></head>`);
  if (inlined === html) {
    return new Response(html, { status: response.status, headers: response.headers });
  }
  const headers = new Headers(response.headers);
  headers.delete("content-length");
  headers.delete("content-encoding");
  headers.delete("etag");
  return new Response(inlined, { status: response.status, headers });
}

function isH3SwallowedErrorBody(body: string): boolean {
  try {
    const payload = JSON.parse(body) as { unhandled?: unknown; message?: unknown };
    return payload.unhandled === true && payload.message === "HTTPError";
  } catch {
    return false;
  }
}

export default {
  async fetch(request: Request, env: unknown, ctx: unknown) {
    // Maintenance otomatis 00.00-01.00 WIB (lihat src/lib/maintenance.ts)
    const now = Date.now();
    if (isMaintenance(now)) {
      const { pathname } = new URL(request.url);
      if (!isBypassPath(pathname)) {
        const retryAfter = String(Math.ceil(msUntilOnline(now) / 1000));
        const headers = { "retry-after": retryAfter, "cache-control": "no-store" };
        // API dan server function dijawab JSON, halaman biasa dijawab HTML
        if (pathname.startsWith("/api/") || pathname.startsWith("/_serverFn")) {
          return Response.json({ ok: false, error: "Sedang maintenance" }, { status: 503, headers });
        }
        return new Response(renderMaintenancePage(now), {
          status: 503,
          headers: { ...headers, "content-type": "text/html; charset=utf-8" },
        });
      }
    }

    try {
      const handler = await getServerEntry();
      const response = await handler.fetch(request, env, ctx);
      return await inlineCss(
        await normalizeCatastrophicSsrResponse(response),
        new URL(request.url).pathname,
      );
    } catch (error) {
      console.error(error);
      return new Response(renderErrorPage(), {
        status: 500,
        headers: { "content-type": "text/html; charset=utf-8" },
      });
    }
  },
};
