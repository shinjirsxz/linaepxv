import { msUntilOnline } from "./maintenance";

/**
 * CSS tampilan maintenance, ala Seika Store (gelap): latar hitam polos,
 * angka besar abu-abu, judul, deskripsi, satu tombol biru.
 * Dipakai bersama oleh halaman 503 dari server (di bawah) dan oleh
 * src/components/MaintenanceGuard.tsx, jadi desain cukup diubah di satu tempat.
 *
 * Halaman dikunci satu layar penuh (position:fixed + overflow:hidden) sehingga tidak bisa di-scroll.
 */
export const MAINTENANCE_CSS = `
.mt-wrap{position:fixed;inset:0;display:flex;align-items:center;justify-content:center;padding:1.5rem 1rem;
  background:#000000;color:#f4f6fa;overflow:hidden;overscroll-behavior:none;touch-action:none;
  font-family:"IBM Plex Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;-webkit-font-smoothing:antialiased}
.mt-fixed{z-index:100000}
.mt-wrap *,.mt-wrap *::before,.mt-wrap *::after{box-sizing:border-box}
.mt-main{width:100%;max-width:36rem;text-align:center;animation:mtRise .35s cubic-bezier(.22,1,.36,1) both}
.mt-code{margin:0;font-size:4.5rem;font-weight:700;line-height:1;letter-spacing:-.02em;color:#8e98ab}
.mt-title{margin:.75rem 0 0;font-size:1.5rem;font-weight:700;line-height:1.25;letter-spacing:-.02em;color:#f4f6fa}
.mt-sub{margin:.75rem 0 0;font-size:1rem;line-height:1.6;color:#b6bdcb}
.mt-actions{margin-top:2rem;display:flex;justify-content:center}
.mt-btn{display:inline-flex;align-items:center;justify-content:center;padding:.7rem 1.4rem;
  border:1px solid transparent;border-radius:.75rem;background:#3b82f6;color:#fff;
  font:inherit;font-size:.875rem;font-weight:700;cursor:pointer;
  transition:background-color .15s ease,border-color .15s ease}
.mt-btn:hover{background:#60a5fa;border-color:#60a5fa}
.mt-btn:focus-visible{outline:2px solid #3b82f6;outline-offset:2px}
@keyframes mtRise{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}
@media (min-width:768px){
  .mt-code{font-size:6rem}
  .mt-title{font-size:1.875rem}
}
@media (prefers-reduced-motion:reduce){
  .mt-wrap *,.mt-wrap *::before,.mt-wrap *::after{animation:none!important}
}
`;

/**
 * Halaman maintenance mandiri (HTML + CSS + JS inline), dikirim server dengan status 503.
 * Tidak bergantung pada bundle React, jadi tetap tampil walau aplikasi tidak dimuat.
 * Tidak menampilkan jam/jadwal; halaman hanya dimuat ulang otomatis saat maintenance selesai.
 */
export function renderMaintenancePage(now: number = Date.now()): string {
  const left = msUntilOnline(now);
  return `<!doctype html>
<html lang="id">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="robots" content="noindex" />
<meta name="theme-color" content="#000000" />
<title>503 Sedang ada perbaikan · Five Fail</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans:wght@400;500;600;700&display=swap" />
<style>
html,body{margin:0;height:100%;overflow:hidden;background:#000000}
${MAINTENANCE_CSS}
</style>
</head>
<body>
<div class="mt-wrap" role="alert">
  <main class="mt-main">
    <p class="mt-code">503</p>
    <h1 class="mt-title">Sedang ada perbaikan</h1>
    <p class="mt-sub">Layanan sementara tidak bisa dibuka. Coba beberapa saat lagi.</p>
    <div class="mt-actions">
      <button class="mt-btn" type="button" onclick="location.reload()">Coba lagi</button>
    </div>
  </main>
</div>
<script>
// Muat ulang otomatis begitu maintenance selesai (tidak ditampilkan ke pengunjung)
setTimeout(function(){location.reload()},${Math.max(1000, left)});
</script>
</body>
</html>`;
}
