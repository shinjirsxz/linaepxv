import { useEffect, useRef, useState, type ComponentType } from "react";

/**
 * Muat komponen hanya saat tempatnya hampir terlihat di layar.
 *
 * Dipakai untuk section di bawah fold beranda (leaderboard, hashtag) yang
 * datanya pun baru diambil lewat effect di browser: kode JS-nya tidak perlu
 * ikut bundle awal dan tidak dimuat sama sekali kalau pengunjung tidak
 * scroll sampai sana. Placeholder setinggi perkiraan isi section menjaga
 * layout tidak melompat (CLS) saat komponen aslinya masuk.
 */
export function LazyOnVisible({
  load,
  minHeight,
}: {
  load: () => Promise<{ default: ComponentType }>;
  minHeight: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const [Comp, setComp] = useState<ComponentType | null>(null);

  useEffect(() => {
    let cancelled = false;
    const start = () => {
      load()
        .then((m) => {
          if (!cancelled) setComp(() => m.default);
        })
        .catch(() => {
          // Chunk gagal dimuat (mis. deploy baru): biarkan placeholder,
          // halaman lain tetap berfungsi. Muat ulang penuh ditangani
          // ErrorComponent di __root bila error sampai ke boundary.
        });
    };
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") {
      start();
      return () => {
        cancelled = true;
      };
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          start();
        }
      },
      // Mulai muat sedikit sebelum terlihat supaya tidak terasa menunggu.
      { rootMargin: "400px 0px" },
    );
    io.observe(el);
    return () => {
      cancelled = true;
      io.disconnect();
    };
    // load adalah fungsi stabil dari pemanggil (didefinisikan di modul route)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (Comp) return <Comp />;
  return <div ref={ref} style={{ minHeight }} aria-hidden="true" />;
}
