import { createRouter } from "@tanstack/react-router";
import { routeTree } from "./routeTree.gen";

// @tanstack/react-query dilepas (30 Des 2026): tidak ada satu pun useQuery
// di aplikasi, QueryClientProvider hanya menambah bundle awal. Data diambil
// lewat server function + useEffect. Kalau nanti butuh react-query, pasang
// lagi provider-nya di src/routes/__root.tsx dan context di sini.
export const getRouter = () => {
  const router = createRouter({
    routeTree,
    scrollRestoration: true,
    defaultPreloadStaleTime: 0,
  });

  return router;
};
