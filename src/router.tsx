import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// @tanstack/react-query dilepas (30 Des 2026): tidak ada satu pun useQuery
// di aplikasi, QueryClientProvider hanya menambah bundle awal. Data diambil
// lewat server function + useEffect. Kalau nanti butuh react-query, pasang
// lagi provider-nya di src/routes/__root.tsx dan context di sini.

// Habis deploy, tab lama masih menunjuk chunk hash lama yang sudah dihapus
// di server. Reload sekali supaya ambil HTML dan chunk terbaru.
if (typeof window !== "undefined") {
  window.addEventListener("vite:preloadError", (e) => {
    const terakhir = Number(sessionStorage.getItem("chunk-reload") || 0);
    if (Date.now() - terakhir > 10000) {
      sessionStorage.setItem("chunk-reload", String(Date.now()));
      e.preventDefault();
      window.location.reload();
    }
  });
}

export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
