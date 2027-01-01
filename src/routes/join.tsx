import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { ArrowUpRight, Hash, Users, type LucideIcon } from "lucide-react";
import {
  WA_URL_SELECTION,
  SELECTION_HASHTAG,
  VISIT_COUNTER_WORKSPACE,
} from "../lib/site-config";
import { join } from "../lib/i18n-join";
import { hitVisitCounter, formatCompact } from "../lib/visit-counter";
import { seo, webPageLd, breadcrumbLd, graph } from "../lib/seo";

const DESCRIPTION =
  "Link resmi grup WhatsApp Five Fail: grup seleksi untuk bergabung ke Gen 1, Gen 2, atau Gen 3.";

export const Route = createFileRoute("/join")({
  head: () =>
    seo({
      title: "Join Five Fail",
      description: DESCRIPTION,
      path: "/join",
      jsonLd: graph(
        webPageLd("WebPage", { name: "Join Five Fail", description: DESCRIPTION, path: "/join" }),
        breadcrumbLd([{ name: "Beranda", path: "/" }, { name: "Join", path: "/join" }]),
      ),
    }),
  component: JoinPage,
});

/** Daftar link di halaman Join. Tambah, ubah, atau hapus baris di sini. */
const LINKS: { title: string; desc: string; url: string; icon: LucideIcon }[] = [
  {
    title: "Grup Seleksi",
    desc: "Pintu masuk untuk semua generasi. Ikuti arahan admin di dalam grup.",
    url: WA_URL_SELECTION,
    icon: Users,
  },
  {
    title: `#${SELECTION_HASHTAG}`,
    desc: "Lihat karya member Five Fail di TikTok.",
    url: `https://www.tiktok.com/tag/${SELECTION_HASHTAG}`,
    icon: Hash,
  },
];

function JoinPage() {
  // Jumlah kunjungan halaman (null = belum termuat / counter belum dikonfigurasi)
  const [visits, setVisits] = useState<number | null>(null);
  const [visitsDone, setVisitsDone] = useState(false);
  useEffect(() => {
    let alive = true;
    hitVisitCounter().then((n) => {
      if (!alive) return;
      setVisits(n);
      setVisitsDone(true);
    });
    return () => {
      alive = false;
    };
  }, []);

  return (
    <main className="mx-auto max-w-xl px-4 pb-12 pt-6">
      <header className="text-center">
        <span className="chip">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          {join.badge}
        </span>
        <h1 className="font-display mt-4 text-balance text-2xl font-bold tracking-tight md:text-3xl">
          {join.title}
        </h1>
        <p className="mx-auto mt-3 max-w-md text-pretty leading-relaxed text-muted-foreground">{join.desc}</p>
      </header>

      <ul className="mt-7 space-y-3">
        {LINKS.map(({ title, desc, url, icon: Icon }) => (
          <li key={title}>
            <a
              href={url}
              target="_blank"
              rel="noopener noreferrer"
              className="glass-card glass-card-hover flex items-center gap-3.5 p-4"
            >
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-primary">
                <Icon className="h-5 w-5" aria-hidden />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-bold">{title}</span>
                <span className="block text-sm leading-snug text-muted-foreground">{desc}</span>
              </span>
              <ArrowUpRight className="h-5 w-5 shrink-0" aria-hidden />
            </a>
          </li>
        ))}
      </ul>

      <div className="mt-6 text-center">
        <Link
          to="/panduan"
          className="mb-2 block text-sm font-semibold text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          Bingung? Lihat panduan bergabung
        </Link>
        <Link
          to="/tentang"
          className="text-sm text-muted-foreground underline-offset-4 transition-colors hover:text-foreground hover:underline"
        >
          {join.readme}
        </Link>
        {VISIT_COUNTER_WORKSPACE && (
          <p
            className="mt-4 font-mono text-xs text-muted-foreground tabular-nums"
            title={visits !== null ? `${visits.toLocaleString("id-ID")} kunjungan` : "Jumlah kunjungan"}
          >
            {visits !== null ? formatCompact(visits) : visitsDone ? "–" : "..."} kunjungan
          </p>
        )}
      </div>
    </main>
  );
}
