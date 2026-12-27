import { useEffect, useState } from "react";

import { isMaintenance } from "../lib/maintenance";
import { MAINTENANCE_CSS } from "../lib/maintenance-page";

/**
 * Untuk tab yang SUDAH terbuka saat jam maintenance mulai: layar maintenance menutup halaman
 * dan website dimuat ulang otomatis begitu maintenance selesai.
 * (Pengunjung baru langsung dapat halaman 503 dari src/server.ts.)
 * Dicek lewat jam perangkat, jadi hanya pelengkap; yang menentukan tetap server.
 * Tampilan memakai CSS yang sama dengan halaman server (MAINTENANCE_CSS), mirip halaman 404.
 * Selama maintenance halaman dikunci: tidak bisa di-scroll.
 */
export function MaintenanceGuard() {
  const [down, setDown] = useState(false);

  useEffect(() => {
    let wasDown = false;
    const tick = () => {
      const maintenance = isMaintenance(Date.now());
      setDown(maintenance);
      if (maintenance) wasDown = true;
      else if (wasDown) window.location.reload(); // maintenance selesai, ambil versi terbaru
    };
    tick();
    const id = window.setInterval(tick, 1000);
    return () => window.clearInterval(id);
  }, []);

  // Kunci scroll halaman di belakang layar maintenance (html + body)
  useEffect(() => {
    if (!down) return;
    const html = document.documentElement;
    const body = document.body;
    const prevHtml = html.style.overflow;
    const prevBody = body.style.overflow;
    html.style.overflow = "hidden";
    body.style.overflow = "hidden";
    return () => {
      html.style.overflow = prevHtml;
      body.style.overflow = prevBody;
    };
  }, [down]);

  if (!down) return null;

  return (
    <div role="alert" className="mt-wrap mt-fixed">
      <style>{MAINTENANCE_CSS}</style>
      <main className="mt-main">
        <p className="mt-code">503</p>
        <h1 className="mt-title">Sedang ada perbaikan</h1>
        <p className="mt-sub">Layanan sementara tidak bisa dibuka. Coba beberapa saat lagi.</p>
        <div className="mt-actions">
          <button className="mt-btn" type="button" onClick={() => window.location.reload()}>
            Coba lagi
          </button>
        </div>
      </main>
    </div>
  );
}
