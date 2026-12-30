import { useEffect, useState } from "react";
import { Loader2, ExternalLink } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { fetchHashtagInfo, type HashtagInfo } from "../lib/tiktok-hashtag";
import { formatNum } from "../lib/format-num";

const DEFAULT_TAGS = ["5fcreator"];

/**
 * Hashtag stats & pencarian akun TikTok — semuanya lewat SERVER FUNCTION
 * (server-side scrape), bukan fetch tikwm langsung dari browser.
 * Sebelumnya browser memanggil tikwm.com langsung → sering kena
 * CORS/rate limit sehingga data tampil "-" (dummy). Sekarang data
 * diambil server dan di-cache, jadi angka yang tampil adalah data asli.
 */
export function HashtagSection() {
  const { t } = useI18n();
  const [tags, setTags] = useState<HashtagInfo[]>(
    DEFAULT_TAGS.map((n) => ({ name: n, views: null, videos: null, desc: null })),
  );
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    void (async () => {
      try {
        const info = await fetchHashtagInfo({ data: { names: DEFAULT_TAGS } });
        if (!cancelled) {
          setTags(info.length > 0 ? info : DEFAULT_TAGS.map((n) => ({ name: n, views: null, videos: null, desc: null, error: "loadFail" as const })));
        }
      } catch {
        if (!cancelled) {
          setTags(DEFAULT_TAGS.map((n) => ({ name: n, views: null, videos: null, desc: null, error: "loadFail" as const })));
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <section className="mt-10">
      <div className="mb-6">
        <h2 className="text-lg font-bold">{t.tiktok.hashtagTitle}</h2>
        <p className="mt-1 text-sm text-muted-foreground">{t.tiktok.hashtagDesc}</p>
      </div>

      <div className="grid gap-4">
        {tags.map((h) => (
          <div key={h.name} className="glass-card glass-card-hover p-4">
            <a
              href={`https://www.tiktok.com/tag/${h.name}`}
              target="_blank"
              rel="noopener"
              className="text-accent-soft inline-flex items-center gap-1.5 font-mono text-sm hover:underline"
            >
              #{h.name}
              <ExternalLink className="h-3.5 w-3.5 opacity-70" />
            </a>
            <div className="mt-5 grid grid-cols-2 gap-4">
              <div>
                <p className="font-display text-xl font-bold">
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  ) : (
                    formatNum(h.views)
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{t.tiktok.views}</p>
              </div>
              <div>
                <p className="font-display text-xl font-bold">
                  {loading ? (
                    <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
                  ) : (
                    formatNum(h.videos)
                  )}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{t.tiktok.videos}</p>
              </div>
            </div>
            {h.error && <p className="mt-3 text-xs text-destructive">{t.tiktok[h.error]}</p>}
          </div>
        ))}
      </div>
    </section>
  );
}

