import { memo, useId, type CSSProperties } from "react";

/**
 * Api streak bergaya TikTok: api bergoyang + glow berdenyut, warna naik level
 * sesuai panjang streak. Ubah batas hari / warna di TIERS di bawah.
 *
 *   1-2 hari  → abu-abu, diam
 *   3-6 hari  → MERAH
 *   7-29 hari → merah-oranye menyala (lebih cepat + glow kuat)
 *   30+ hari  → api biru (paling panas)
 */
interface Tier {
  min: number;
  from: string; // warna bawah api luar
  to: string; // warna atas api luar
  core: string; // warna api dalam
  text: string; // warna angka
  bg: string; // latar chip
  glow: string; // warna glow
  speed: number; // detik per goyangan (0 = diam)
}

const TIERS: Tier[] = [
  { min: 30, from: "#000000", to: "#525252", core: "#a3a3a3", text: "#d4d4d4", bg: "rgba(163,163,163,.12)", glow: "163,163,163", speed: 0.5 },
  { min: 7, from: "#2563eb", to: "#22d3ee", core: "#e0f7ff", text: "#60a5fa", bg: "rgba(37,99,235,.14)", glow: "56,189,248", speed: 0.65 },
  { min: 3, from: "#0891b2", to: "#67e8f9", core: "#ecfeff", text: "#22d3ee", bg: "rgba(6,182,212,.14)", glow: "34,211,238", speed: 0.85 },
  { min: 0, from: "#94a3b8", to: "#cbd5e1", core: "#f1f5f9", text: "#94a3b8", bg: "transparent", glow: "148,163,184", speed: 0 },
];

export const streakTier = (days: number) => TIERS.find((t) => days >= t.min) ?? TIERS[TIERS.length - 1];

const OUTER =
  "M12 1.5C12 1.5 13.4 4.9 11.1 8C9.2 10.5 5.8 12.4 5.8 16.2C5.8 19.5 8.5 22.4 12 22.4C15.5 22.4 18.2 19.5 18.2 16.2C18.2 13.4 16.7 11.6 15.4 10C15.2 11.3 14.5 12.2 13.5 12.5C14.1 9.1 13.6 4.7 12 1.5Z";
const INNER =
  "M12 22.4C10 22.4 8.6 20.9 8.6 19C8.6 17.3 9.8 16.2 10.9 14.9C11.3 14.4 11.6 13.7 11.6 12.9C13.2 14.2 15.4 16.1 15.4 19C15.4 20.9 14 22.4 12 22.4Z";

export const StreakFlame = memo(function StreakFlame({
  days,
  className = "",
  title,
}: {
  days: number;
  className?: string;
  title?: string;
}) {
  const gid = useId();
  const t = streakTier(days);
  const hot = t.speed > 0;
  const vars = { "--sf-speed": `${t.speed}s`, "--sf-glow": t.glow } as CSSProperties;
  return (
    <span
      className={`sf-chip ${hot ? "sf-hot" : ""} ${className}`}
      style={{ ...vars, color: t.text, background: t.bg, borderColor: hot ? `rgba(${t.glow},0.35)` : undefined }}
      title={title ?? `Streak ${days} hari`}
    >
      <svg viewBox="0 0 24 24" className="sf-svg" aria-hidden>
        <defs>
          <linearGradient id={gid} x1="0" y1="1" x2="0" y2="0">
            <stop offset="0" stopColor={t.from} />
            <stop offset="1" stopColor={t.to} />
          </linearGradient>
        </defs>
        <path d={OUTER} fill={`url(#${gid})`} className="sf-outer" />
        <path d={INNER} fill={t.core} className="sf-inner" />
      </svg>
      <span className="sf-num">{days}</span>
    </span>
  );
});
