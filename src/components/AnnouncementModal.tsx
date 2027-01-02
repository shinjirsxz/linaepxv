import { useEffect, useRef, useState } from "react";
import { Megaphone, X } from "lucide-react";

import { ANNOUNCEMENT } from "../lib/site-config";

/**
 * Popup pengumuman saat website dibuka (isi diatur di ANNOUNCEMENT, src/lib/site-config.ts).
 *
 * - Tampil setelah splash screen selesai, sekali saja per pengumuman:
 *   penutupan apa pun (Tutup / X / Esc / klik latar) langsung diingat di
 *   localStorage per `id`, jadi tidak muncul lagi di perangkat itu sampai
 *   `id` pengumuman diganti.
 * - Esc, klik latar gelap, dan tombol X juga menutup. Fokus dikunci di dalam popup.
 * - Semua akses storage dibungkus try/catch (mode privat bisa menolaknya).
 *
 * PERBAIKAN BUG (Des 2026) — popup memblokir sidebar:
 * Dulu popup muncul 1,1 detik setelah load — berbarengan dengan splash — dan
 * menutupi SELURUH layar (backdrop z-10001) di setiap kunjungan baru, karena
 * penutupan hanya diingat bila kotak "Jangan tampilkan lagi" dicentang.
 * Akibatnya sidebar (dan semua tombol) tidak bisa diklik sampai popup ditutup,
 * dan popup itu muncul lagi di kunjungan berikutnya. Sekarang:
 *  - Penutupan APA PUN (tombol Tutup / X / Esc / klik latar) langsung diingat
 *    per `id` pengumuman, jadi popup tampil sekali saja per pengumuman.
 *  - Muncul lebih lambat (2,2 detik) supaya splash screen selesai dulu.
 *  - Efek pengunci scroll hanya bergantung pada `open` (dulu `dontShow` /
 *    `closing` ikut memicu efek ulang dan mengunci scroll berulang-ulang).
 */

const STORAGE_PREFIX = "ff-announcement-hidden:";
const SHOW_DELAY_MS = 2200; // beri waktu splash selesai dulu (splash min 700ms, maks 4 detik)
const CLOSE_ANIM_MS = 180; // samakan dengan annFadeOut di styles.css

function isHidden(id: string) {
  try {
    return localStorage.getItem(STORAGE_PREFIX + id) === "1";
  } catch {
    return false;
  }
}

function rememberHidden(id: string) {
  try {
    localStorage.setItem(STORAGE_PREFIX + id, "1");
  } catch {
    /* abaikan */
  }
}

/** Ubah URL di dalam teks jadi tautan yang bisa diklik. */
function linkify(text: string) {
  return text.split(/(https?:\/\/[^\s,]+)/g).map((part, i) =>
    /^https?:\/\//.test(part) ? (
      <a
        key={i}
        href={part}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-[var(--ring)] underline underline-offset-2 hover:brightness-125"
      >
        {part}
      </a>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

export function AnnouncementModal() {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const dialogRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ANNOUNCEMENT || isHidden(ANNOUNCEMENT.id)) return;
    const id = window.setTimeout(() => setOpen(true), SHOW_DELAY_MS);
    return () => window.clearTimeout(id);
  }, []);

  const close = () => {
    if (closing) return;
    // Ingat penutupan apa pun (bukan hanya bila kotak dicentang) — popup
    // tampil sekali saja per pengumuman, bukan di setiap kunjungan baru.
    if (ANNOUNCEMENT) rememberHidden(ANNOUNCEMENT.id);
    setClosing(true); // jalankan animasi keluar dulu
    window.setTimeout(() => setOpen(false), CLOSE_ANIM_MS);
  };

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    const html = document.documentElement;
    const prevOverflow = html.style.overflow;
    html.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
        return;
      }
      if (e.key !== "Tab" || !dialogRef.current) return;
      const items = dialogRef.current.querySelectorAll<HTMLElement>(
        'a[href], button:not([disabled]), input:not([disabled])',
      );
      if (items.length === 0) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("keydown", onKey);
      html.style.overflow = prevOverflow;
      prevFocus?.focus?.();
    };
  }, [open]);

  if (!ANNOUNCEMENT || !open) return null;
  const a = ANNOUNCEMENT;

  return (
    <div
      className={`ann-backdrop${closing ? " is-closing" : ""}`}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) close();
      }}
    >
      <div
        ref={dialogRef}
        className="ann-card"
        data-lenis-prevent
        role="dialog"
        aria-modal="true"
        aria-labelledby="ann-title"
        aria-describedby="ann-body"
      >
        <button ref={closeRef} type="button" className="ann-x" onClick={close} aria-label="Close announcement">
          <X size={16} aria-hidden />
        </button>

        <div className="ann-head">
          <span className="ann-icon" aria-hidden>
            <Megaphone size={20} />
          </span>
          <div className="min-w-0">
            <span className="ann-tag">
              {a.label} <i aria-hidden>•</i> {a.date}
            </span>
            <h2 id="ann-title" className="ann-title">
              {a.title}
            </h2>
          </div>
        </div>

        <p id="ann-body" className="ann-body">
          {linkify(a.body)}
        </p>

        {a.quote && <blockquote className="ann-quote">{linkify(a.quote)}</blockquote>}

        <div className="ann-foot">
          <button type="button" className="ann-close" onClick={close}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
