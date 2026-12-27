import { useEffect, useRef } from "react";

/**
 * Menjeda animasi CSS elemen yang sedang di luar layar.
 *
 * Satu IntersectionObserver dipakai bersama oleh semua elemen. Saat elemen keluar
 * dari layar, class `anim-paused` dipasang langsung ke DOM (TANPA setState, jadi tidak
 * ada re-render React). Aturan `.anim-paused` di styles.css yang menghentikan semua
 * animasi di dalamnya. Begitu elemen masuk layar lagi, animasi lanjut.
 *
 * Efeknya: puluhan api streak / badge yang tidak terlihat tidak lagi dihitung
 * tiap frame, jadi scroll tetap ringan walau daftar panjang.
 */
let shared: IntersectionObserver | null = null;

function getObserver(): IntersectionObserver | null {
  if (typeof IntersectionObserver === "undefined") return null;
  if (!shared) {
    shared = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          entry.target.classList.toggle("anim-paused", !entry.isIntersecting);
        }
      },
      { rootMargin: "120px 0px" },
    );
  }
  return shared;
}

export function usePauseOffscreen<T extends HTMLElement>() {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    const io = getObserver();
    if (!el || !io) return;
    io.observe(el);
    return () => io.unobserve(el);
  }, []);
  return ref;
}
