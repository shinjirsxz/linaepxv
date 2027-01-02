import { MotionConfig } from "motion/react";
import { SEASON_SCRIPT } from "../lib/season";
import { SiteNav } from "../components/SiteNav";
import {
  Outlet,
  Link,
  createRootRoute,
  HeadContent,
  Scripts,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import {
  useEffect,
  useLayoutEffect,
  useState,
  type ComponentType,
  type ReactNode,
} from "react";

// Tidak ada <link rel="stylesheet"> di head: CSS utama di-inline server
// ke HTML sebagai <style> (lihat inlineCss di src/server.ts) supaya tidak
// ada permintaan CSS render-blocking. Kalau link-nya tetap didaftarkan di
// sini, client akan menambahkannya lagi setelah hydration dan file CSS
// terunduh percuma. Mengimpor styles.css?inline dari sini juga jangan:
// seluruh CSS akan ikut masuk bundle JS client.
import archivoFont from "../assets/archivo-latin.woff2?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ogImagePath } from "../lib/og-pages";
import { FAVICON_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "../lib/site-config";
import { KoiPond } from "../components/KoiPond";
import { SiteFooter } from "../components/SiteFooter";
import { LanguageProvider } from "../lib/i18n";

// Popup pengumuman & penjaga maintenance tidak dibutuhkan untuk render awal
// (keduanya baru bekerja lewat effect di browser), jadi dimuat terpisah
// setelah halaman tampil supaya tidak membebani bundle awal. Dimuat manual
// lewat dynamic import + state, bukan React.lazy/Suspense.

function NotFoundComponent() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-6xl font-bold">404</h1>
        <h2 className="mt-4 text-base font-bold">Halaman tidak ditemukan</h2>
        <p className="mt-2 text-sm text-muted-foreground">
          Alamat yang kamu buka tidak ada atau sudah dipindah.
        </p>
        <div className="mt-6">
          <Link to="/" className="btn-primary">
            Ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

function ErrorComponent({ error }: { error: unknown; reset: () => void }) {
  const router = useRouter();
  console.error(error);
  const message = error instanceof Error ? error.message : String(error);

  useEffect(() => {
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
    // Chunk JS lama hilang setelah deploy baru: muat ulang penuh satu kali.
    if (/dynamically imported module|module script failed|preload CSS/i.test(message)) {
      try {
        const key = "ff-reload:" + window.location.pathname;
        if (Date.now() - Number(sessionStorage.getItem(key) ?? 0) > 30000) {
          sessionStorage.setItem(key, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // sessionStorage tidak tersedia: biarkan tombol "Muat ulang".
      }
    }
  }, [error, message]);

  function handleTryAgain() {
    // Navigate back if possible, otherwise go home, avoids re-triggering
    // the same broken route that caused this error boundary to fire.
    if (router.history.length > 1) {
      router.history.back();
    } else {
      router.navigate({ to: "/" });
    }
  }

  function handleReload() {
    // Muat ulang penuh (bukan navigasi SPA): mengambil HTML + chunk JS
    // terbaru dari server. Ini pemulihan yang benar bila penyebabnya
    // adalah deploy yang baru selesai, HTML lama + chunk JS lama yang
    // sudah tidak ada lagi, karena "Kembali" / "Ke beranda" hanya
    // bernavigasi di dalam SPA tanpa memuat ulang JS.
    window.location.reload();
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="font-display text-xl font-bold">Halaman gagal dimuat</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          Terjadi kesalahan. Kembali ke halaman sebelumnya atau ke beranda.
        </p>
        <p className="mt-2 break-words font-mono text-xs text-muted-foreground">{message}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <button onClick={handleReload} className="btn-primary">
            Muat ulang
          </button>
          <button
            onClick={handleTryAgain}
            className="btn-ghost"
          >
            Kembali
          </button>
          <Link to="/" className="btn-ghost">
            Ke beranda
          </Link>
        </div>
      </div>
    </div>
  );
}

// Fallback saja: tiap route meng-override lewat seo() dengan gambar sesuai halamannya.
const OG_IMAGE_URL = `${SITE_URL}${ogImagePath("/")}`;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1, viewport-fit=cover" },
      { title: `${SITE_NAME} | ${SITE_TAGLINE}` },
      { name: "description", content: SITE_DESCRIPTION },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "id_ID" },
      { property: "og:title", content: `${SITE_NAME} | ${SITE_TAGLINE}` },
      { property: "og:description", content: SITE_DESCRIPTION },
      { property: "og:url", content: SITE_URL },
      { property: "og:image", content: OG_IMAGE_URL },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      {
        property: "og:image:alt",
        content: `${SITE_NAME} | ${SITE_TAGLINE}`,
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: `${SITE_NAME} | ${SITE_TAGLINE}` },
      { name: "twitter:description", content: SITE_DESCRIPTION },
      { name: "twitter:image", content: OG_IMAGE_URL },
      { name: "theme-color", content: "#ffffff" },
    ],
    links: [
      { rel: "icon", href: FAVICON_URL, type: "image/jpeg" },
      { rel: "shortcut icon", href: FAVICON_URL, type: "image/jpeg" },
      { rel: "apple-touch-icon", href: FAVICON_URL },
      // Font Archivo di-host sendiri (lihat @font-face di styles.css) dan
      // di-preload sejajar CSS: tidak ada lagi rantai render-blocking
      // HTML → CSS Google Fonts → file woff2.
      {
        rel: "preload",
        href: archivoFont,
        as: "font",
        type: "font/woff2",
        crossOrigin: "anonymous",
      },
      // Manifes Agentic Resource Discovery (public/.well-known/ard.json)
      // supaya registry/agen AI menemukan resource situs ini.
      { rel: "ard", type: "application/json", href: `${SITE_URL}/.well-known/ard.json` },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFoundComponent,
  errorComponent: ErrorComponent,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="id" suppressHydrationWarning>
      <head>
        <HeadContent />
        <script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} />
        <script dangerouslySetInnerHTML={{ __html: SEASON_SCRIPT }} />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

// Dijalankan sebelum halaman tampil (anti kedip) dan tetap bekerja walau
// hydration ditunda (lihat deferHydration di src/server.ts).
const THEME_SCRIPT = `(function(){var d=document.documentElement;
function set(v){d.classList.toggle("dark",v);var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=v?"#080d1c":"#ffffff"}
var s=null;try{s=localStorage.getItem("theme")}catch(e){}
set(s==="dark");
document.addEventListener("click",function(e){if(!e.target.closest||!e.target.closest("[data-theme-toggle]"))return;
var v=!d.classList.contains("dark");set(v);try{localStorage.setItem("theme",v?"dark":"light")}catch(e){}})})();`;

// useLayoutEffect di server memunculkan warning → pakai useEffect saat SSR
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Kembali ke atas setiap pindah halaman (TanStack Router tidak melakukannya
 * sendiri). Ini PERILAKU, bukan animasi, dulu logika ini hidup di dalam
 * PageTransition, yang sudah dihapus karena animasi masuk tiap pindah
 * halaman tidak lagi diinginkan (hanya landing yang punya animasi masuk).
 */
function ScrollToTop() {
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  useIsoLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function RootComponent() {
  // Animasi loading (SplashScreen) DIHAPUS total atas permintaan user,
  // website langsung tampil tanpa intro apa pun.
  // Popup pengumuman & penjaga maintenance baru dipasang saat browser idle
  // (atau maks 2,5 detik): keduanya tidak dibutuhkan untuk render/LCP, dan
  // chunk-nya tidak perlu bersaing dengan muatan awal. Popup memang baru
  // tampil 2,2 detik setelah komponennya terpasang, jadi totalnya sedikit
  // lebih lambat dari sebelumnya; halaman maintenance untuk pengunjung baru
  // tetap dijawab server (503), guard ini hanya untuk tab yang sudah terbuka.
  const [Extras, setExtras] = useState<{
    AnnouncementModal: ComponentType;
    MaintenanceGuard: ComponentType;
  } | null>(null);
  useEffect(() => {
    let done = false;
    const show = () => {
      if (done) return;
      done = true;
      Promise.all([
        import("../components/AnnouncementModal"),
        import("../components/MaintenanceGuard"),
      ])
        .then(([a, m]) =>
          setExtras({
            AnnouncementModal: a.AnnouncementModal,
            MaintenanceGuard: m.MaintenanceGuard,
          }),
        )
        .catch(() => {
          // Chunk gagal dimuat: halaman tetap berfungsi tanpa popup/guard.
        });
    };
    const timer = window.setTimeout(show, 2500);
    const idle =
      typeof window.requestIdleCallback === "function"
        ? window.requestIdleCallback(show, { timeout: 2500 })
        : undefined;
    return () => {
      done = true;
      window.clearTimeout(timer);
      if (idle !== undefined) window.cancelIdleCallback(idle);
    };
  }, []);

  return (
      <LanguageProvider>
        <MotionConfig reducedMotion="user">
        <ScrollToTop />
        <KoiPond />
        <div className="site-shell">
          <SiteNav />
          <div className="site-content">
            <Outlet />
          </div>
          <SiteFooter />
        </div>
        {Extras && (
          <>
            <Extras.AnnouncementModal />
            <Extras.MaintenanceGuard />
          </>
        )}
        </MotionConfig>
      </LanguageProvider>
  );
      }
