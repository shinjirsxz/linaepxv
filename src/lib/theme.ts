/**
 * Tema terang/gelap ala shikimori.cloud: default TERANG (putih + ungu), gelap tetap bisa dipilih, ganti instan tanpa transisi,
 * pilihan tersimpan di localStorage kunci 'fivefail-theme' (kunci sendiri supaya
 * tidak bentrok dengan toko Seika/Ciel), diterapkan sebelum paint lewat script
 * inline di <head> (lihat src/routes/__root.tsx).
 */

export const THEME_STORAGE_KEY = "fivefail-theme";

export type Theme = "dark" | "light";

export function getStoredTheme(): Theme {
  try {
    return window.localStorage.getItem(THEME_STORAGE_KEY) === "dark" ? "dark" : "light";
  } catch {
    return "light";
  }
}

/** Terapkan tema ke <html> + meta theme-color, tanpa transisi. */
export function applyTheme(theme: Theme) {
  const dark = theme === "dark";
  document.documentElement.classList.toggle("dark", dark);
  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, dark ? "dark" : "light");
  } catch {
    /* abaikan (mode privat) */
  }
  const mc = document.querySelector('meta[name="theme-color"]');
  if (mc) mc.setAttribute("content", dark ? "#09090b" : "#ffffff");
}

export function toggleTheme(): Theme {
  const next: Theme = document.documentElement.classList.contains("dark") ? "light" : "dark";
  applyTheme(next);
  return next;
}
