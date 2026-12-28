import { SiteNav } from "../components/SiteNav";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import {
  Outlet,
  Link,
  createRootRouteWithContext,
  HeadContent,
  Scripts,
  useRouter,
  useRouterState,
} from "@tanstack/react-router";
import { useEffect, useLayoutEffect, type ReactNode } from "react";

import appCss from "../styles.css?url";
import { reportLovableError } from "../lib/lovable-error-reporting";
import { ogImagePath } from "../lib/og-pages";
import { FAVICON_URL, SITE_DESCRIPTION, SITE_NAME, SITE_TAGLINE, SITE_URL } from "../lib/site-config";
import { SiteFooter } from "../components/SiteFooter";
import { AnnouncementModal } from "../components/AnnouncementModal";
import { MaintenanceGuard } from "../components/MaintenanceGuard";
import { ParallaxBackground } from "../components/ParallaxBackground";
import { LanguageProvider } from "../lib/i18n";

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

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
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
      { name: "theme-color", content: "#000000" },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "icon", href: FAVICON_URL, type: "image/jpeg" },
      { rel: "shortcut icon", href: FAVICON_URL, type: "image/jpeg" },
      { rel: "apple-touch-icon", href: FAVICON_URL },
      { rel: "preconnect", href: "https://fonts.googleapis.com" },
      { rel: "preconnect", href: "https://fonts.gstatic.com", crossOrigin: "anonymous" },
      {
        rel: "stylesheet",
        href: "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@75..125,400..900&display=swap",
      },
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
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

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
  const { queryClient } = Route.useRouteContext();
  // Animasi loading (SplashScreen) DIHAPUS total atas permintaan user,
  // website langsung tampil tanpa intro apa pun.

  return (
    <QueryClientProvider client={queryClient}>
      <LanguageProvider>
        <ScrollToTop />
        <ParallaxBackground />
        <div className="site-shell">
          <SiteNav />
          <div className="site-content">
            <Outlet />
          </div>
          <SiteFooter />
        </div>
        <AnnouncementModal />
        <MaintenanceGuard />
      </LanguageProvider>
    </QueryClientProvider>
  );
      }
