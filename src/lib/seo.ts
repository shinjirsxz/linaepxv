import { ogImagePath, ogPageFor } from "./og-pages";
import {
  OG_IMAGE_URL,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_TAGLINE,
  SITE_URL,
} from "./site-config";

type JsonLd = Record<string, unknown>;

export interface SeoOptions {
  /** Judul halaman (tag <title>, og:title, twitter:title). */
  title: string;

  /** Meta description, ideal 120–160 karakter. */
  description: string;

  /** Path halaman, mis. "/join". Dipakai untuk canonical & og:url. */
  path: string;

  /**
   * Override gambar OG/Twitter (URL absolut atau path). Kalau kosong, gambar
   * dipilih otomatis dari `path` lewat registry src/lib/og-pages.json.
   */
  image?: string;

  /** true → <meta name="robots" content="noindex, nofollow">. */
  noindex?: boolean;

  /** Satu atau lebih blok JSON-LD (schema.org). */
  jsonLd?: JsonLd | JsonLd[];
}

export const absoluteUrl = (path: string) =>
  `${SITE_URL}${path.startsWith("/") ? path : `/${path}`}`;

/**
 * Helper untuk `head()` di tiap route TanStack.
 * Menghasilkan title, description, canonical, OpenGraph, Twitter Card,
 * robots & JSON-LD.
 */
export function seo({
  title,
  description,
  path,
  image,
  noindex,
  jsonLd,
}: SeoOptions) {
  const url = absoluteUrl(path);

  const imageUrl = image
    ? /^https?:\/\//.test(image)
      ? image
      : absoluteUrl(image)
    : absoluteUrl(ogImagePath(path));

  const ogPage = ogPageFor(path);
  const imageAlt = ogPage
    ? `${SITE_NAME} | ${ogPage.title.replace(/\n/g, " ")}`
    : `${SITE_NAME} | ${SITE_TAGLINE}`;

  const blocks = jsonLd
    ? Array.isArray(jsonLd)
      ? jsonLd
      : [jsonLd]
    : [];

  return {
    meta: [
      { title },
      { name: "description", content: description },
      {
        name: "robots",
        content: noindex
          ? "noindex, nofollow"
          : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1",
      },
      { property: "og:site_name", content: SITE_NAME },
      { property: "og:locale", content: "id_ID" },
      { property: "og:type", content: "website" },
      { property: "og:url", content: url },
      { property: "og:title", content: title },
      { property: "og:description", content: description },
      { property: "og:image", content: imageUrl },
      { property: "og:image:secure_url", content: imageUrl },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: imageAlt },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: title },
      { name: "twitter:description", content: description },
      { name: "twitter:image", content: imageUrl },
      { name: "twitter:image:alt", content: imageAlt },
    ],
    links: [
      { rel: "canonical", href: url },
    ],
    scripts: blocks.map((block) => ({
      type: "application/ld+json",
      // Escape "<" agar string di dalam JSON tidak dapat menutup tag <script>.
      children: JSON.stringify(block).replace(/</g, "\\u003c"),
    })),
  };
}

/* ── Builder schema.org ─────────────────────────────────────────────── */

export const organizationLd: JsonLd = {
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  alternateName: ["5Fail", "Five Fail", "FiveFail"],
  url: SITE_URL,
  logo: {
    "@type": "ImageObject",
    url: OG_IMAGE_URL,
  },
  image: OG_IMAGE_URL,
  description: SITE_DESCRIPTION,
  sameAs: [
    // Tambahkan akun resmi di sini
    // (misalnya TikTok, Instagram, atau media sosial resmi).
  ],
};

export const websiteLd: JsonLd = {
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  alternateName: `${SITE_NAME} | ${SITE_TAGLINE}`,
  description: SITE_DESCRIPTION,
  inLanguage: "id-ID",
  publisher: {
    "@id": `${SITE_URL}/#organization`,
  },
};

export const graph = (...nodes: JsonLd[]): JsonLd => ({
  "@context": "https://schema.org",
  "@graph": nodes,
});

export const breadcrumbLd = (
  items: { name: string; path: string }[],
): JsonLd => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: absoluteUrl(item.path),
  })),
});

export const webPageLd = (
  type: "WebPage" | "AboutPage" | "CollectionPage" | "ProfilePage",
  options: {
    name: string;
    description: string;
    path: string;
  },
): JsonLd => ({
  "@type": type,
  "@id": `${absoluteUrl(options.path)}#webpage`,
  url: absoluteUrl(options.path),
  name: options.name,
  description: options.description,
  inLanguage: "id-ID",
  isPartOf: {
    "@id": `${SITE_URL}/#website`,
  },
  about: {
    "@id": `${SITE_URL}/#organization`,
  },
});
