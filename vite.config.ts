// @lovable.dev/vite-tanstack-config already includes the following - do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
    // Code splitting per route AKTIF (default TanStack Router): beranda hanya
    // memuat JS beranda, halaman lain dimuat saat dibuka. Sebelumnya
    // codeSplittingOptions defaultBehavior: [] memaksa semua halaman masuk
    // satu bundle index (492 KB) sehingga audit "unused JavaScript" ~75 KiB.
    // Chunk lama yang hilang setelah deploy sudah ditangani ErrorComponent
    // di src/routes/__root.tsx (muat ulang penuh satu kali).
  },
});
