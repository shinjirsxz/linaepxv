import { useEffect } from "react";

/**
 * Efek animasi otomatis tanpa perlu ubah tiap halaman:
 *  1. REVEAL — setiap `.glass-card` / `.lego-block` / `[data-reveal-auto]` yang masih di
 *     bawah layar muncul dengan fade + naik + un-blur begitu di-scroll ke sana.
 *     Elemen yang sudah terlihat saat halaman dibuka tidak disembunyikan (tanpa kedip).
 *  2. TILT 3D + kilau — elemen ber-atribut `data-tilt` miring mengikuti kursor (desktop).
 * Baris leaderboard (.rk-row-*, .lb-in) dilewati karena sudah punya animasi sendiri.
 *
 * PERBAIKAN BUG (Des 2026) — hydration mismatch:
 * Dulu `scan()` langsung jalan di useEffect dan mengubah atribut DOM
 * (`data-reveal-done`, `data-reveal`, `--rv-delay`) pada elemen hasil SSR
 * DI DALAM boundary route yang dimuat malas (Suspense/Lazy) — sebelum React
 * selesai menghidrasi boundary itu. React 19 mendeteksi atribut-atribut itu
 * sebagai mismatch, membuang hasil SSR, dan me-render ulang subtree —
 * yang ikut me-reset animasi GSAP di WordReveal (judul terjebak hilang).
 * Sekarang:
 *  - Scan pertama DITUNDA sampai halaman selesai dimuat (`load` atau 400ms),
 *    saat hidrasi sudah selesai, dan scan yang dipicu MutationObserver pun
 *    ditahan sampai sinyal siap itu datang.
 *  - Penanda "sudah dipindai" disimpan di WeakSet (sisi JS saja), bukan lagi
 *    sebagai atribut DOM — satu atribut hasil mutasi lebih sedikit.
 *  - Bila IntersectionObserver tidak tersedia, JANGAN sembunyikan apa pun
 *    (return sebelum scan) supaya konten tetap terlihat.
 *  - Pengaman: 3 detik setelah scan, elemen yang sedang terlihat di layar
 *    tapi masih tersembunyi dibuka paksa (bila IO macet).
 */
const SELECTOR = ".glass-card, .lego-block, [data-reveal-auto]";
const SKIP = ".rk-row-top, .rk-row-flat, .rk-row-solid, .lb-in, .nav-dock, .rm-page, .reveal-skip";
// reveal-skip: elemen berisi foto (kartu Gen, CTA berlatar foto, kartu
// leaderboard/avatar, hasil pencarian TikTok) dikecualikan dari animasi
// reveal — foto harus tampil statis, tidak ikut teranimasi.

export function RevealOnScroll() {
  useEffect(() => {
    if (window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) return;
    // Tanpa IntersectionObserver, jangan sembunyikan apa pun.
    if (typeof IntersectionObserver === "undefined") return;

    const done = new WeakSet<HTMLElement>();
    let ready = false;
    let timer = 0;

    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          const el = e.target as HTMLElement;
          io.unobserve(el);
          el.dataset.reveal = "in";
          // Lepas atribut setelah selesai supaya transisi hover bawaan kembali normal
          window.setTimeout(() => el.removeAttribute("data-reveal"), 1100);
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );

    const scan = () => {
      if (!ready) return;
      const vh = window.innerHeight;
      let n = 0;
      document.querySelectorAll<HTMLElement>(SELECTOR).forEach((el) => {
        if (el.hasAttribute("data-reveal") || el.matches(SKIP) || el.closest(SKIP)) return;
        if (done.has(el)) return;
        done.add(el);
        if (el.getBoundingClientRect().top < vh * 0.92) return; // sudah terlihat → biarkan
        el.dataset.reveal = "";
        el.style.setProperty("--rv-delay", `${(n++ % 4) * 70}ms`);
        io.observe(el);
      });
    };
    const debounced = () => {
      window.clearTimeout(timer);
      timer = window.setTimeout(scan, 80);
    };

    // Pengaman: elemen yang terlihat tapi masih tersembunyi dibuka paksa.
    const forceRevealVisible = () => {
      const vh = window.innerHeight;
      document.querySelectorAll<HTMLElement>("[data-reveal]").forEach((el) => {
        const r = el.getBoundingClientRect();
        if (r.top < vh * 0.92 && r.bottom > 0) {
          el.dataset.reveal = "in";
          window.setTimeout(() => el.removeAttribute("data-reveal"), 1100);
        }
      });
    };

    // Tunda scan pertama sampai hidrasi selesai (load / 400ms).
    const arm = () => {
      if (ready) return;
      ready = true;
      scan();
      window.setTimeout(forceRevealVisible, 3000);
    };
    let armTimer = 0;
    if (document.readyState === "complete") {
      armTimer = window.setTimeout(arm, 150);
    } else {
      window.addEventListener("load", arm, { once: true });
      armTimer = window.setTimeout(arm, 400);
    }

    const mo = new MutationObserver(debounced);
    mo.observe(document.body, { childList: true, subtree: true });

    // ── Tilt 3D ──
    const canHover = window.matchMedia?.("(hover: hover)").matches ?? false;
    const onMove = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-tilt]") as HTMLElement | null;
      if (!el) return;
      const r = el.getBoundingClientRect();
      const px = (e.clientX - r.left) / r.width;
      const py = (e.clientY - r.top) / r.height;
      el.style.setProperty("--ty", `${((px - 0.5) * 10).toFixed(2)}deg`);
      el.style.setProperty("--tx", `${((0.5 - py) * 10).toFixed(2)}deg`);
      el.style.setProperty("--gx", `${(px * 100).toFixed(1)}%`);
      el.style.setProperty("--gy", `${(py * 100).toFixed(1)}%`);
      el.style.setProperty("--glow", "1");
    };
    const onOut = (e: PointerEvent) => {
      const el = (e.target as HTMLElement | null)?.closest?.("[data-tilt]") as HTMLElement | null;
      if (!el || el.contains(e.relatedTarget as Node | null)) return;
      el.style.setProperty("--tx", "0deg");
      el.style.setProperty("--ty", "0deg");
      el.style.setProperty("--glow", "0");
    };
    if (canHover) {
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("pointerout", onOut, { passive: true });
    }

    return () => {
      io.disconnect();
      mo.disconnect();
      window.clearTimeout(timer);
      window.clearTimeout(armTimer);
      window.removeEventListener("load", arm);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerout", onOut);
    };
  }, []);

  return null;
}
