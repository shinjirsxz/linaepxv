import { memo, useState, type CSSProperties } from "react";

import { cleanName, conicGradient, rankTone, textGradient } from "../lib/rank-colors";

/**
 * Foto profil + nama untuk leaderboard.
 * Gaya ditentukan peringkat, lihat src/lib/rank-colors.ts:
 *   1-3 → cincin warna berganti-ganti + glow · 4 ke bawah → foto polos, TANPA border.
 */

const cssVars = (v: Record<string, string | number>) => v as CSSProperties;

// Warna latar inisial dibuat dari nama, jadi tiap orang punya warna sendiri
function nameHue(name: string) {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  return h;
}

// Ambil huruf/angka pertama (lewati emoji & simbol di depan nama)
function initialOf(name: string) {
  const m = name.match(/[\p{L}\p{N}]/u);
  return (m ? m[0] : "?").toUpperCase();
}

function PhotoContent({ name, avatarUrl, size }: { name: string; avatarUrl: string | null; size: number }) {
  const [broken, setBroken] = useState(false);
  if (!avatarUrl || broken) {
    const h = nameHue(name);
    return (
      <span
        aria-hidden
        className="grid h-full w-full place-items-center font-display font-bold"
        style={{
          background: `hsl(${h} 28% 90%)`,
          color: `hsl(${h} 40% 26%)`,
          fontSize: size * 0.42,
        }}
      >
        {initialOf(name)}
      </span>
    );
  }
  return (
    <img
      src={avatarUrl}
      alt={`Profile photo of ${name}`}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className="h-full w-full object-cover"
    />
  );
}

export const RankAvatar = memo(function RankAvatar({
  name,
  avatarUrl,
  size,
  rank,
  plain = false,
}: {
  name: string;
  avatarUrl: string | null;
  size: number;
  rank: number;
  /** true = foto polos tanpa cincin/border walau juara 1-3 (dipakai di /leaderboard) */
  plain?: boolean;
}) {
  const tone = rankTone(rank);
  const shown = cleanName(name);

  // Juara 1-3: cincin gradient yang berputar, ada jeda putih tipis antara cincin dan foto
  if (!plain && tone.kind === "animated" && tone.palette && tone.color) {
    const ring = rank === 1 ? 4 : 3;
    const gap = 2;
    return (
      <span
        className="rk-ring"
        style={{
          width: size,
          height: size,
        }}
      >
        {/* Warna polos → cukup satu lapisan statis (tanpa animasi putar yang tidak kelihatan) */}
        {tone.solid ? (
          <span className="absolute inset-0" style={{ background: tone.color }} aria-hidden />
        ) : (
          <span
            className="rk-spin"
            style={{ background: conicGradient(tone.palette), ...cssVars({ "--rk-dur": `${tone.seconds}s` }) }}
            aria-hidden
          />
        )}
        <span className="rk-gap bg-background" style={{ inset: ring }} aria-hidden />
        <span className="rk-photo" style={{ inset: ring + gap }}>
          <PhotoContent name={shown} avatarUrl={avatarUrl} size={size} />
        </span>
      </span>
    );
  }

  // Peringkat 4 ke bawah: foto polos, tanpa border dan tanpa bayangan
  return (
    <span className="inline-block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}>
      <PhotoContent name={shown} avatarUrl={avatarUrl} size={size} />
    </span>
  );
});

/**
 * Nama member. Juara 1-3 memakai teks gradient yang bergerak, selain itu teks biasa.
 * Nama dirapikan dulu (karakter tak terlihat & spasi ganda dibuang).
 */
export const RankName = memo(function RankName({
  name,
  rank,
  className = "",
}: {
  name: string;
  rank: number;
  className?: string;
}) {
  const tone = rankTone(rank);
  const shown = cleanName(name);
  const base = "font-display tracking-tight";
  if (tone.palette && tone.solid) {
    return (
      <span className={`${base} font-bold ${className}`} style={{ color: tone.color ?? undefined }} title={shown}>
        {shown}
      </span>
    );
  }
  if (tone.palette) {
    return (
      <span
        className={`rk-name ${base} font-bold ${className}`}
        style={{ backgroundImage: textGradient(tone.palette), ...cssVars({ "--rk-dur": `${tone.seconds * 2}s` }) }}
        title={shown}
      >
        {shown}
      </span>
    );
  }
  return (
    <span className={`${base} font-semibold ${className}`} title={shown}>
      {shown}
    </span>
  );
});
