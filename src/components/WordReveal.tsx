import { Fragment, useLayoutEffect, useRef, type CSSProperties, type ElementType } from "react";

/**
 * Judul yang muncul PER KATA saat di-scroll.
 *
 * DULU memakai GSAP + ScrollTrigger — dan itu yang membuat SEMUA judul hilang:
 * `gsap.set(yPercent: 115)` menyembunyikan kata, lalu tween ScrollTrigger-nya
 * bisa macet (terbukti di browser: tween dilaporkan selesai/progress 1 tapi
 * transform inline tetap di nilai awal 115%, dan tidak ada yang memperbaikinya).
 * Penyebab pemicunya: RevealOnScroll mengubah atribut DOM hasil SSR sebelum
 * React selesai hidrasi → hydration mismatch → React me-render ulang subtree
 * → efek GSAP jalan ulang di tengah jalan. Mekanisme itu tidak punya
 * pemulihan sendiri, jadi judul bisa terjebak tak terlihat selamanya.
 *
 * SEKARANG: IntersectionObserver + transisi CSS saja, tanpa GSAP.
 * - Keadaan default (tanpa JS / IO tidak ada / reduced-motion): teks TERLIHAT
 *   penuh — keadaan tersembunyi hanya dipasang oleh JS di useLayoutEffect
 *   (sebelum paint pertama) dan hanya bila IO tersedia.
 * - Begitu judul masuk viewport, class `wr-in` dipasang → kata naik satu
 *   per satu (stagger lewat `--i`).
 * - Pengaman: timer 1,5 detik memasang `wr-in` apa pun yang terjadi, jadi
 *   judul tidak akan pernah terjebak tersembunyi bila IO macet.
 * - Teks asli tetap terbaca screen reader lewat aria-label.
 * Gaya ada di `.wr-*` (src/styles.css).
 */
type Props = {
  as?: ElementType;
  className?: string;
  children: string;
  /** Jeda antar kata (detik). */
  stagger?: number;
  /** Kilau putih yang menyapu teks (kiri → kanan, berulang). */
  shine?: boolean;
  /** Kilau berwarna (pakai --tone dari parent / class tone-*), bukan putih. */
  shineColor?: boolean;
};

// useLayoutEffect di server memunculkan warning → pakai useEffect saat SSR.
const useIsoLayoutEffect = typeof window !== "undefined" ? useLayoutEffect : () => {};

export function WordReveal({ as: Tag = "h2", className, children, stagger = 0.07, shine = false, shineColor = false }: Props) {
  const ref = useRef<HTMLElement>(null);
  const words = children.split(/\s+/).filter(Boolean);

  useIsoLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    // Reduced-motion atau tanpa IntersectionObserver: jangan sembunyikan apa pun.
    if (
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches ||
      typeof IntersectionObserver === "undefined"
    ) {
      return;
    }
    // Pasang keadaan tersembunyi (sebelum paint, jadi tidak ada kedip),
    // lalu buka begitu judul terlihat — plus pengaman timer.
    el.classList.add("wr-armed");
    let done = false;
    const reveal = () => {
      if (done) return;
      done = true;
      el.classList.add("wr-in");
    };
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          if (e.isIntersecting) {
            io.disconnect();
            reveal();
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.05 },
    );
    io.observe(el);
    // Pengaman: bila IO tidak pernah memanggil balik, buka paksa.
    const safety = window.setTimeout(reveal, 1500);
    return () => {
      io.disconnect();
      window.clearTimeout(safety);
    };
  }, [children, stagger]);

  return (
    <Tag
      ref={ref}
      className={`wr ${shine ? "wr-shine" : ""} ${shine && shineColor ? "wr-shine-color" : ""} ${className ?? ""}`}
      aria-label={children}
      style={{ "--wr-stagger": `${stagger}s` } as CSSProperties}
    >
      {words.map((w, i) => (
        <Fragment key={`${w}-${i}`}>
          <span className="wr-word" aria-hidden="true" style={{ "--i": i } as CSSProperties}>
            <span className="wr-inner">{w}</span>
          </span>
          {i < words.length - 1 ? " " : null}
        </Fragment>
      ))}
    </Tag>
  );
}
