import { useEffect } from "react";
import Lenis from "lenis";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Smooth scroll (Lenis) yang disinkronkan dengan GSAP ScrollTrigger.
 *  - Lenis dijalankan lewat gsap.ticker (satu loop animasi untuk semuanya, tanpa rAF ganda).
 *  - Setiap Lenis scroll → ScrollTrigger.update() supaya animasi scrub tetap pas.
 *  - Scroll otomatis dihentikan saat ada overlay yang mengunci scroll (<html style="overflow:hidden">,
 *    mis. AnnouncementModal / MaintenanceGuard) dan dilanjutkan lagi saat overlay ditutup.
 *  - Dilewati kalau pengguna memilih "reduce motion". Di layar sentuh scroll tetap native (lebih ringan).
 * Komponen ini tidak merender apa pun — cukup dipasang sekali di __root.tsx.
 */
export function SmoothScroll() {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      autoRaf: false,
    });

    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Hentikan Lenis saat halaman dikunci oleh overlay
    const html = document.documentElement;
    const sync = () => {
      const locked =
        html.style.overflow === "hidden" || document.body.hasAttribute("data-scroll-locked");
      if (locked) lenis.stop();
      else lenis.start();
    };
    sync();
    const mo = new MutationObserver(sync);
    mo.observe(html, { attributes: true, attributeFilter: ["style"] });
    mo.observe(document.body, { attributes: true, attributeFilter: ["style", "data-scroll-locked"] });

    return () => {
      mo.disconnect();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, []);

  return null;
}
