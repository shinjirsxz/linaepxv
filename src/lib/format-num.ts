/** Format angka ringkas: 1234 -> "1.2K", 1500000 -> "1.5M", dst. */
export function formatNum(n?: number | null) {
  if (n == null) return "-";
  if (n >= 1_000_000_000) return (n / 1_000_000_000).toFixed(1) + "B";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1_000) return (n / 1_000).toFixed(1) + "K";
  return String(n);
}
