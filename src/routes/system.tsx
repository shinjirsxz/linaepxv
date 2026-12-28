import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { seo } from "../lib/seo";
import { fetchSystemStatus, type SystemStatus } from "../lib/system-status";

export const Route = createFileRoute("/system")({
  head: () =>
    seo({
      title: "Status Sistem",
      description: "Status server & metrik sistem Five Fail.",
      path: "/system",
      noindex: true,
    }),
  component: SystemPage,
});


const INTERVAL_MS = 10_000;
const SAMPLES = 30;

function useStatus() {
  const [data, setData] = useState<SystemStatus | null>(null);
  const [failed, setFailed] = useState(false);
  const [times, setTimes] = useState<number[]>([]);
  const [checkedAt, setCheckedAt] = useState<string | null>(null);

  useEffect(() => {
    let alive = true;
    async function check() {
      if (document.visibilityState !== "visible") return;
      const t0 = performance.now();
      try {
        const next = await fetchSystemStatus();
        if (!alive) return;
        const ms = Math.round(performance.now() - t0);
        setData(next);
        setFailed(false);
        setTimes((prev) => [...prev, ms].slice(-SAMPLES));
      } catch {
        if (alive) setFailed(true);
      }
      if (alive) setCheckedAt(new Date().toLocaleTimeString("id-ID"));
    }
    check();
    const id = setInterval(check, INTERVAL_MS);
    return () => {
      alive = false;
      clearInterval(id);
    };
  }, []);

  return { data, failed, times, checkedAt };
}

function Rows({ title, rows }: { title: string; rows: [string, string][] }) {
  return (
    <section className="mt-8">
      <h2 className="text-lg font-bold">{title}</h2>
      <dl className="st-rows">
        {rows.map(([label, value]) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

function SystemPage() {
  const { data, failed, times, checkedAt } = useStatus();
  const db = data?.database;
  const num = (n: number | undefined) => (db?.ok && n !== undefined ? n.toLocaleString("id-ID") : "-");
  const last = times.at(-1);
  const max = Math.max(1, ...times);
  const headline = failed
    ? "Server tidak bisa dihubungi"
    : !data
      ? "Memeriksa status"
      : db?.ok
        ? "Semua layanan berjalan"
        : "Database sedang bermasalah";

  return (
    <main className="mx-auto max-w-3xl px-4 pt-8 pb-12">
      <h1 className="text-2xl font-bold">{headline}</h1>
      <p className="mt-2 text-sm text-muted-foreground">
        {checkedAt ? `Diperiksa ${checkedAt}, diperbarui tiap 10 detik.` : "Menghubungi server."}
      </p>

      <Rows
        title="Server"
        rows={[
          ["Waktu respons", last !== undefined && !failed ? `${last} ms` : "-"],
          ["Platform", data?.platform ?? "-"],
          ["Region", data?.region ?? "-"],
          ["Runtime", data?.runtime ?? "-"],
          ["Memori proses", data?.memoryMb ? `${data.memoryMb} MB` : "-"],
        ]}
      />

      {times.length > 1 && (
        <div className="st-bars" role="img" aria-label={`Riwayat waktu respons, tertinggi ${max} ms`}>
          {times.map((ms, i) => (
            <span key={i} style={{ height: `${(ms / max) * 100}%` }} title={`${ms} ms`} />
          ))}
        </div>
      )}

      <Rows
        title="Database absen"
        rows={[
          ["Koneksi", !db ? "-" : db.ok ? `Tersambung (${db.latencyMs} ms)` : "Gagal"],
          ["Member yang pernah absen", num(db?.members)],
          ["Total absen", num(db?.absen)],
          ["Streak tertinggi", db?.ok ? `${db.bestStreak} hari` : "-"],
        ]}
      />
    </main>
  );
}
