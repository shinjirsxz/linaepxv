import { useEffect, useLayoutEffect, type RefObject } from "react";

// useLayoutEffect di server memunculkan warning → pakai useEffect saat SSR
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Animasi untuk halaman /tentang — IntersectionObserver + transisi CSS saja.
 *
 * DULU memakai GSAP `gsap.from` + ScrollTrigger — bahaya yang sama seperti
 * WordReveal lama: `gsap.from({ opacity: 0 })` langsung menyembunyikan
 * elemen, dan bila trigger-nya macet (mis. setelah hydration mismatch
 * me-render ulang halaman), konten bisa terjebak tak terlihat selamanya.
 *
 * SEKARANG:
 * - Keadaan default (tanpa JS / tanpa IO / reduced-motion): semua TERLIHAT.
 *   Keadaan tersembunyi hanya dipasang JS di useLayoutEffect (sebelum paint)
 *   lewat class `rm-armed` di root, dan hanya bila IO tersedia.
 * - `data-rm="fade"` / `data-rm="rise"` / `data-rm="pop"` / `[data-rm-group]`:
 *   begitu masuk viewport, class `rm-in` dipasang → transisi CSS masuk.
 *   Anak grup diberi stagger lewat `--rm-d` (0,12 dtk per anak).
 * - `data-rm="line"` (garis penghubung aturan): tumbuh mengikuti scroll,
 *   dihitung manual dari posisi elemen (tanpa GSAP scrub). Bila JS gagal,
 *   garis tampil penuh seperti biasa.
 * - Pengaman: 2 detik setelah mount, semua elemen dibuka paksa — tidak ada
 *   yang bisa terjebak tersembunyi bila observer macet.
 */
export function useTentangMotion(root: RefObject<HTMLElement | null>, deps: unknown[] = []) {
  useIsoLayoutEffect(() => {
    const el = root.current;
    if (!el) return;
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }

    el.classList.add("rm-armed");

    // Stagger anak grup
    el.querySelectorAll<HTMLElement>("[data-rm-group]").forEach((group) => {
      Array.from(group.children).forEach((child, i) => {
        (child as HTMLElement).style.setProperty("--rm-d", `${i * 0.12}s`);
      });
    });

    const revealables = el.querySelectorAll<HTMLElement>(
      "[data-rm='fade'], [data-rm='rise'], [data-rm='pop'], [data-rm-group]",
    );
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          (e.target as HTMLElement).classList.add("rm-in");
          io.unobserve(e.target);
        }
      },
      { rootMargin: "0px 0px -10% 0px", threshold: 0.05 },
    );
    revealables.forEach((n) => io.observe(n));

    // Garis penghubung: tumbuh mengikuti scroll (start: atas garis di 88%
    // viewport, selesai: bawah garis di 60% viewport).
    const lines = Array.from(el.querySelectorAll<HTMLElement>("[data-rm='line']"));
    let ticking = false;
    const updateLines = () => {
      ticking = false;
      const vh = window.innerHeight;
      for (const line of lines) {
        const r = line.getBoundingClientRect();
        const start = vh * 0.88;
        const end = vh * 0.6;
        const total = start - end || 1;
        const p = Math.min(1, Math.max(0, (start - r.top) / total));
        // Bila garis sudah lewat viewport, biarkan penuh.
        line.style.transform = `scaleY(${r.bottom < end ? 1 : p})`;
      }
    };
    const onScroll = () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(updateLines);
    };
    if (lines.length > 0) {
      updateLines();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onScroll);
    }

    // Pengaman: buka semua bila observer macet.
    const safety = window.setTimeout(() => {
      revealables.forEach((n) => n.classList.add("rm-in"));
      lines.forEach((line) => {
        line.style.transform = "scaleY(1)";
      });
    }, 2000);

    return () => {
      io.disconnect();
      window.clearTimeout(safety);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      el.classList.remove("rm-armed");
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, deps);
}
