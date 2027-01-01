import { useEffect, useRef } from "react";

/* Kolam koi pixel art: kanvas resolusi rendah yang diperbesar tanpa blur. */
const PX = 3; // 1 piksel seni = 3px layar (perbesar = makin kotak-kotak)
const SEG = 24; // jumlah ruas badan
const GAP = 2.7; // jarak antar ruas pada ukuran penuh
const SIZE = 1; // perbesar/perkecil ikan (mis. 1.3)
// setengah lebar badan dari moncong sampai pangkal ekor
const WIDTH = [3, 5.6, 7.4, 8.8, 9.7, 10.3, 10.6, 10.5, 10.2, 9.7, 9.1, 8.4, 7.6, 6.8, 6, 5.2, 4.5, 3.8, 3.3, 2.8, 2.5, 2.3, 2.2, 2.1];
const WATER_EVERY = 14; // detik: jarak antar kemunculan air
const WATER_FOR = 7; // detik: lama air tampil

const COLORS = [
  { body: "#d92b2f", light: "#f4544a", dark: "#8f0d16", patch: "#fff3e8", shade: "#e8cfc0", fin: "#ff9d8f" }, // merah
  { body: "#2a62d6", light: "#4c8df0", dark: "#14286e", patch: "#eaf4ff", shade: "#bcd3ee", fin: "#93c4ff" }, // biru
];

type Pt = { x: number; y: number };
type Fish = { c: (typeof COLORS)[number]; spine: Pt[]; angle: number; goal: Pt; phase: number; phase0: number };

export function KoiPond() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let W = 0;
    let H = 0;
    let k0 = 1; // skala ikan mengikuti lebar layar
    const resize = () => {
      W = canvas.width = Math.ceil(window.innerWidth / PX);
      H = canvas.height = Math.ceil(window.innerHeight / PX);
      k0 = SIZE * Math.min(1, Math.max(0.65, window.innerWidth / 900));
    };
    resize();

    // titik acak di dekat tepi layar supaya ikan berputar mengelilingi halaman
    const edgePoint = (side: number): Pt => {
      const m = 45 * k0;
      const r = Math.random();
      return [
        { x: m + r * (W - 2 * m), y: m },
        { x: W - m, y: m + r * (H - 2 * m) },
        { x: m + r * (W - 2 * m), y: H - m },
        { x: m, y: m + r * (H - 2 * m) },
      ][side % 4];
    };

    const sides = [0, 2];
    const fish: Fish[] = COLORS.map((c, i) => {
      const start = { x: W * (i ? 0.75 : 0.25), y: H * (i ? 0.7 : 0.3) };
      return {
        c,
        angle: i ? Math.PI : 0,
        phase: i * 2,
        phase0: i * 2.4 + 0.6, // pola corak tiap ikan
        goal: edgePoint(sides[i] + 1),
        spine: Array.from({ length: SEG }, (_, k) => ({ x: start.x + (i ? k : -k) * GAP * k0, y: start.y })),
      };
    });

    let lure: (Pt & { until: number }) | null = null;
    let ripples: (Pt & { born: number })[] = [];
    let now = 0;

    const onClick = (e: MouseEvent) => {
      const p = { x: e.clientX / PX, y: e.clientY / PX };
      if (e.detail === 0) return; // klik dari keyboard
      lure = { ...p, until: now + 4 };
      ripples.push({ ...p, born: now }, { ...p, born: now + 0.25 });
    };

    // isi poligon per baris, supaya tepinya tetap tajam (tanpa anti-alias)
    const poly = (pts: Pt[], color: string) => {
      ctx.fillStyle = color;
      const ys = pts.map((p) => p.y);
      for (let y = Math.floor(Math.min(...ys)); y <= Math.max(...ys); y++) {
        const xs: number[] = [];
        pts.forEach((p, i) => {
          const q = pts[(i + 1) % pts.length];
          if (p.y <= y + 0.5 !== q.y <= y + 0.5) xs.push(p.x + ((y + 0.5 - p.y) / (q.y - p.y)) * (q.x - p.x));
        });
        xs.sort((m, n) => m - n);
        for (let i = 0; i + 1 < xs.length; i += 2) {
          ctx.fillRect(Math.round(xs[i]), y, Math.max(1, Math.round(xs[i + 1]) - Math.round(xs[i])), 1);
        }
      }
    };

    const swim = (f: Fish, i: number, dt: number) => {
      const head = f.spine[0];
      if (lure && now > lure.until) lure = null;
      // tiap ikan berhenti di sisi berbeda dari titik klik agar tidak menumpuk
      const t = lure ? { x: lure.x + Math.cos(now * 1.6 + i * Math.PI) * 34 * k0, y: lure.y + Math.sin(now * 1.6 + i * Math.PI) * 34 * k0 } : f.goal;
      const dist = Math.hypot(t.x - head.x, t.y - head.y);
      if (!lure && dist < 35) f.goal = edgePoint(++sides[i] + 1);
      let diff = Math.atan2(t.y - head.y, t.x - head.x) - f.angle;
      diff = Math.atan2(Math.sin(diff), Math.cos(diff));
      const turn = (lure ? 3.6 : 1.3) * dt;
      f.angle += Math.max(-turn, Math.min(turn, diff));
      const speed = lure ? Math.min(70, 20 + dist) : 24;
      f.phase += dt * (3 + speed / 10);
      const a = f.angle + Math.sin(f.phase) * 0.25;
      head.x += Math.cos(a) * speed * dt;
      head.y += Math.sin(a) * speed * dt;
      for (let k = 1; k < SEG; k++) {
        const p = f.spine[k - 1];
        const q = f.spine[k];
        const d = Math.hypot(q.x - p.x, q.y - p.y) || 1;
        q.x = p.x + ((q.x - p.x) / d) * GAP * k0;
        q.y = p.y + ((q.y - p.y) / d) * GAP * k0;
      }
    };

    // badan digambar piksel demi piksel: u = posisi kepala→ekor, v = samping (-1..1)
    const drawBody = (f: Fish, shadow: boolean) => {
      const s = f.spine;
      const xs = s.map((p) => p.x);
      const ys = s.map((p) => p.y);
      const pad = 12 * k0;
      for (let y = Math.floor(Math.min(...ys) - pad); y <= Math.max(...ys) + pad; y++) {
        for (let x = Math.floor(Math.min(...xs) - pad); x <= Math.max(...xs) + pad; x++) {
          let best = 9;
          let u = 0;
          let v = 0;
          for (let k = 0; k < SEG - 1; k++) {
            const a = s[k];
            const dx = s[k + 1].x - a.x;
            const dy = s[k + 1].y - a.y;
            const len = dx * dx + dy * dy || 1;
            const t = Math.max(0, Math.min(1, ((x - a.x) * dx + (y - a.y) * dy) / len));
            const ex = x - a.x - dx * t;
            const ey = y - a.y - dy * t;
            const w = (WIDTH[k] + (WIDTH[k + 1] - WIDTH[k]) * t) * k0;
            const q = Math.hypot(ex, ey) / w;
            if (q < best) {
              best = q;
              u = (k + t) / (SEG - 1);
              v = q * Math.sign(dx * ey - dy * ex);
            }
          }
          if (best > 1) continue;
          let color = "#04213a";
          if (!shadow) {
            const c = f.c;
            const n = Math.sin(u * 17 + f.phase0) + Math.sin(v * 3.1 + u * 9 + f.phase0 * 2) + Math.sin(u * 31 - v * 5) * 0.4;
            const white = n > 0.75;
            color = white ? c.patch : c.body;
            const row = Math.floor(u * 22);
            const scale = u > 0.2 && Math.abs(v) < 0.8 && (u * 22) % 1 < 0.3 && Math.floor(v * 4 + (row % 2) * 0.5) % 2 === 0;
            if (scale) color = white ? c.shade : c.dark;
            if (!white && !scale && v > -0.45 && v < -0.1) color = c.light; // kilau punggung
            if (Math.abs(v) > 0.76) color = white ? c.shade : c.dark; // sisi bulat
          }
          ctx.fillStyle = color;
          ctx.fillRect(x, y, 1, 1);
        }
      }
    };

    const drawFish = (f: Fish) => {
      const s = f.spine;
      // titik relatif terhadap ruas k: maju `along`, menyamping `side`
      const at = (k: number, along: number, side: number): Pt => {
        const i = Math.max(1, k);
        const a = Math.atan2(s[i - 1].y - s[i].y, s[i - 1].x - s[i].x);
        return {
          x: s[k].x + (Math.cos(a) * along - Math.sin(a) * side) * k0,
          y: s[k].y + (Math.sin(a) * along + Math.cos(a) * side) * k0,
        };
      };
      // sirip tembus pandang dengan jari-jari sirip
      const fin = (root: Pt, edge: Pt[]) => {
        ctx.globalAlpha = 0.72;
        poly([root, ...edge], f.c.fin);
        ctx.globalAlpha = 0.9;
        ctx.fillStyle = f.c.patch;
        for (const e of edge) {
          for (let t = 0.25; t < 1; t += 0.07) {
            ctx.fillRect(Math.round(root.x + (e.x - root.x) * t), Math.round(root.y + (e.y - root.y) * t), 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      };

      ctx.globalAlpha = 0.16;
      ctx.translate(6, 9);
      drawBody(f, true);
      ctx.translate(-6, -9);
      ctx.globalAlpha = 1;
      const flap = Math.sin(f.phase) * 3;
      for (const d of [-1, 1]) {
        fin(at(6, 0, d * 8), [at(7, 2, d * (19 + flap * 0.5)), at(9, -2, d * (21 + flap)), at(12, -2, d * (17 + flap)), at(11, 0, d * 8)]);
        fin(at(15, 0, d * 4), [at(17, 0, d * 11), at(19, -2, d * 10), at(18, 0, d * 3)]);
      }
      // ekor kipas yang melambai
      const end = SEG - 1;
      const w = Math.sin(f.phase - 1.8) * 5;
      fin(at(end - 1, 0, 0), [at(end, -8, -10 + w), at(end, -18, -14 + w), at(end, -20, -8 + w), at(end, -11, w * 0.7), at(end, -20, 8 + w), at(end, -18, 14 + w), at(end, -8, 10 + w)]);
      drawBody(f, false);
      // sirip punggung
      poly([at(8, 0, 0), at(11, 0, 2.5), at(16, 0, 0.8), at(17, 0, 0), at(12, 0, 0)], f.c.dark);
      // kumis, insang, dan mata
      for (const d of [-1, 1]) {
        ctx.fillStyle = f.c.dark;
        for (let t = 0; t <= 1; t += 0.12) {
          const p = at(0, 2 + t * 6 - t * t * 2, d * (2 + t * 6));
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        }
        for (let t = 0; t <= 1; t += 0.1) {
          const p = at(4, -t * 5, d * (9 - t * t * 4));
          ctx.fillRect(Math.round(p.x), Math.round(p.y), 1, 1);
        }
        const e = at(2, 0, d * 5);
        const x = Math.round(e.x);
        const y = Math.round(e.y);
        ctx.fillStyle = "#fff3c4";
        ctx.fillRect(x - 1, y - 1, 4, 4);
        ctx.fillStyle = "#0b0b12";
        ctx.fillRect(x, y, 2, 2);
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(x, y, 1, 1);
      }
    };

    const drawWater = (alpha: number, dark: boolean) => {
      ctx.globalAlpha = alpha * (dark ? 0.16 : 0.22);
      ctx.fillStyle = dark ? "#0e4a6e" : "#7dd3fc";
      ctx.fillRect(0, 0, W, H);
      // riak bergelombang
      ctx.globalAlpha = alpha * 0.7;
      ctx.fillStyle = dark ? "#38bdf8" : "#0ea5e9";
      for (let row = 0, y = 8; y < H; y += 22, row++) {
        const shift = ((now * (row % 2 ? 7 : -7)) % 46) + (row % 2) * 23;
        for (let x = shift - 46; x < W + 46; x += 46) {
          const bob = Math.round(Math.sin(now * 2 + row + x / 40) * 2);
          const X = Math.round(x);
          ctx.fillRect(X, y + bob, 4, 1);
          ctx.fillRect(X + 4, y + bob - 1, 6, 1);
          ctx.fillRect(X + 10, y + bob, 4, 1);
        }
      }
      // gelembung naik
      for (let n = 0; n < 18; n++) {
        const x = Math.round((n * 97) % W);
        const y = Math.round(H - ((now * (9 + (n % 5) * 3) + n * 53) % (H + 10)));
        ctx.fillRect(x, y - 1, 2, 1);
        ctx.fillRect(x, y + 2, 2, 1);
        ctx.fillRect(x - 1, y, 1, 2);
        ctx.fillRect(x + 2, y, 1, 2);
      }
      ctx.globalAlpha = 1;
    };

    const render = (dt: number) => {
      const dark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, W, H);
      // air muncul halus setiap beberapa detik
      const t = (now + WATER_EVERY - 3) % WATER_EVERY;
      if (t < WATER_FOR) drawWater(Math.min(1, t, WATER_FOR - t), dark);
      ripples = ripples.filter((r) => now - r.born < 1.4);
      for (const r of ripples) {
        const age = now - r.born;
        if (age < 0) continue;
        ctx.globalAlpha = 1 - age / 1.4;
        ctx.fillStyle = dark ? "#7dd3fc" : "#0284c7";
        const rad = 3 + age * 22;
        for (let a = 0; a < Math.PI * 2; a += 2.5 / rad) {
          ctx.fillRect(Math.round(r.x + Math.cos(a) * rad), Math.round(r.y + Math.sin(a) * rad * 0.7), 1, 1);
        }
      }
      ctx.globalAlpha = 1;
      fish.forEach((f, i) => {
        swim(f, i, dt);
        drawFish(f);
      });
    };

    let raf = 0;
    let last = 0;
    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (ms - last < 32) return; // ±30 fps, hemat baterai
      const dt = Math.min(0.06, (ms - last) / 1000);
      last = ms;
      now += dt;
      render(dt);
    };

    const onResize = () => {
      resize();
      if (still) render(0);
    };
    window.addEventListener("resize", onResize);
    if (still) render(0);
    else {
      document.addEventListener("click", onClick);
      raf = requestAnimationFrame(loop);
    }
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", onResize);
      document.removeEventListener("click", onClick);
    };
  }, []);

  return <canvas ref={ref} aria-hidden="true" className="koi-pond" />;
}
