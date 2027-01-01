import { Crown } from "lucide-react";
import { RankAvatar, RankName } from "./RankAvatar";

export type PodiumEntry = { name: string; avatarUrl: string | null; rank: number; label: string };

// Tampil 2 - 1 - 3: juara 1 di tengah dan paling tinggi
const ORDER = [1, 0, 2];

/** Podium emas, perak, perunggu. Dipakai di beranda dan /leaderboard. */
export function Podium({ entries }: { entries: PodiumEntry[] }) {
  return (
    <ol className="pd" aria-label="Tiga peringkat teratas">
      {ORDER.map((idx) => {
        const e = entries[idx];
        if (!e) return <li key={idx} aria-hidden />;
        const place = idx + 1;
        return (
          <li key={idx} className={`pd-col pd-${place}`} aria-label={`Juara ${place}`}>
            <div className="pd-who lb-in">
              {place === 1 && <Crown className="pd-crown" aria-hidden />}
              <span className="pd-avatar">
                <RankAvatar name={e.name} avatarUrl={e.avatarUrl} size={place === 1 ? 76 : 60} rank={e.rank} plain />
              </span>
              <p className="pd-name">
                <RankName name={e.name} rank={e.rank} />
              </p>
              <p className="pd-label">{e.label}</p>
            </div>
            <div className="pd-block lb-rise" aria-hidden>
              {place}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
