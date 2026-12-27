import pages from "./og-pages.json";

export interface OgPage {
  path: string;
  slug: string;
  badge: string;
  title: string;
  subtitle: string;
}

const ogPages = pages as OgPage[];

const normalizePath = (path: string): string =>
  path === "/"
    ? "/"
    : `/${path.replace(/^\/+|\/+$/g, "")}`;

export function ogPageFor(path: string): OgPage | undefined {
  const normalizedPath = normalizePath(path);

  return ogPages.find((page) => page.path === normalizedPath);
}

export function ogImagePath(path: string): string {
  const page =
    ogPageFor(path) ??
    ogPages.find((item) => item.path === "/$");

  return `/og/${page?.slug ?? "notfound"}.jpg?v=3`;
                      }
