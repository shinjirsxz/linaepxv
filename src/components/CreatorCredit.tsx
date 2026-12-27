import { CREATOR_LINKS, CREATOR_NAME } from "../lib/site-config";

/**
 * Teks "Create by Ciel". Nama TIDAK bisa diklik (tanpa link).
 * Chip sosial (CREATOR_LINKS) hanya tampil kalau showChips=true.
 */
export function CreatorCredit({
  className = "",
  showChips = true,
  visitLabel,
  visitTitle,
}: {
  className?: string;
  showChips?: boolean;
  /** Teks jumlah kunjungan (mis. "3K", "...", "–"). Kosong/undefined = tidak ditampilkan. */
  visitLabel?: string;
  visitTitle?: string;
}) {
  return (
    <div className={`flex flex-wrap items-center justify-center gap-2 ${className}`}>
      {visitLabel !== undefined && (
        <>
          <span
            className="inline-flex items-center gap-1.5 font-mono text-xs text-muted-foreground tabular-nums"
            title={visitTitle ?? "Jumlah kunjungan"}
          >
            <svg
              viewBox="0 0 24 24"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="h-3.5 w-3.5"
              aria-hidden="true"
            >
              <circle cx="12" cy="13" r="2" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
              <path
                d="M12 7.5C7.69517 7.5 4.47617 11.0833 3.39473 12.4653C3.14595 12.7832 3.14595 13.2168 3.39473 13.5347C4.47617 14.9167 7.69517 18.5 12 18.5C16.3048 18.5 19.5238 14.9167 20.6053 13.5347C20.8541 13.2168 20.8541 12.7832 20.6053 12.4653C19.5238 11.0833 16.3048 7.5 12 7.5Z"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
            {visitLabel}
          </span>
          <span className="text-muted-foreground/50" aria-hidden="true">
            |
          </span>
        </>
      )}
      <span className="hero-chip text-muted-foreground">
        Create by{" "}
        <strong className="text-foreground">{CREATOR_NAME}</strong>
      </span>
      {showChips && CREATOR_LINKS.map((l) => (
        <a
          key={l.url}
          href={l.url}
          target="_blank"
          rel="noopener noreferrer"
          className="chip transition-colors hover:text-foreground"
        >
          {l.label}
        </a>
      ))}
    </div>
  );
}
