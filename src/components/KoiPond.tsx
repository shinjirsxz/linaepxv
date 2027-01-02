import { useEffect, useRef } from "react";

/* Kolam koi pixel art: kanvas resolusi rendah yang diperbesar tanpa blur. */
const PX = 3; // 1 piksel seni = 3px layar (perbesar = makin kotak-kotak)
const SEG = 24; // jumlah ruas badan
const GAP = 2.7; // jarak antar ruas pada ukuran penuh
const SIZE = 0.95; // ukuran ikan (panjang ±190px di desktop, dikecilkan dari 1.35)
// setengah lebar badan dari moncong sampai pangkal ekor
const WIDTH = [3, 5.6, 7.4, 8.8, 9.7, 10.3, 10.6, 10.5, 10.2, 9.7, 9.1, 8.4, 7.6, 6.8, 6, 5.2, 4.5, 3.8, 3.3, 2.8, 2.5, 2.3, 2.2, 2.1];
// Badan putih bercak warna + outline hitam, ala docs.slvf67.xyz.
const COLORS = [
  { body: "#fdfdfd", light: "#f4544a", dark: "#14161c", patch: "#d92b2f", patchDark: "#a31621", shade: "#dfe3ea", fin: "#ffb3ab" }, // putih-merah
  { body: "#fdfdfd", light: "#4c8df0", dark: "#14161c", patch: "#2456d6", patchDark: "#173a8f", shade: "#dbe4f5", fin: "#a9c8ff" }, // putih-biru
];

/* Topi ikan per tema musiman. Huruf = warna, titik = kosong. Baris bawah menempel di kepala. */
const HAT_COLORS: Record<string, string> = { r: "#d92b2f", w: "#ffffff", k: "#14161c", g: "#f5b301", e: "#15803d", p: "#6d28d9", o: "#ea580c" };
const HATS: Record<string, string[]> = {
  natal: [".....rrww", "....rrrww", "...rrrr..", "..rrrrr..", ".rrrrrrr.", "wwwwwwwww", "wwwwwwwww"],
  tahunbaru: ["....w....", "....p....", "...ggg...", "...ppp...", "..ggggg..", "..ppppp..", ".ggggggg."],
  imlek: ["....g....", "...ggg...", "..rrrrr..", ".rrrgrrr.", ".rrrrrrr.", "ggggggggg"],
  puasa: [".kkkkkkk.", "kkkkkkkkk", "kkkkkkkkk", "kkkkkkkkk", "ggggggggg"],
  lebaran: [".eeeeeee.", "eeeeeeeee", "eegeegeee", "eeeeeeeee", "ggggggggg"],
  iduladha: ["...wwww..", ".wwwwwww.", "wwkwwwwww", "wwwwkkwww", ".eeeeeee."],
  merdeka: ["rrrrrrrrr.r", "rrrrrrrrrrr", "wwwwwwwwwww", "wwwwwwwww.w"],
  halloween: ["......p..", "....ppp..", "....pp...", "...ppp...", "..ooooo..", "ppppppppp"],
};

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
      k0 = SIZE * Math.min(1, Math.max(0.5, window.innerWidth / 900));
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
    let now = 0;

    // Cipratan ala docs.slvf67.xyz (diamati langsung ±170 detik):
    // BUKAN tetes air beterbangan — murni satu cincin riak lingkaran
    // pixel tipis berwarna biru-abu sangat pucat yang mengembang lalu
    // memudar ±2 detik. Tiap ikan memunculkan cincin di ekornya tiap
    // 1,5-3 detik (acak, independen), pusatnya diam di titik
    // kemunculan sementara ikan berenang pergi. Riak klik bentuknya
    // sama, hanya lebih besar (diameter akhir ±220-250px layar).
    type Ripple = Pt & { born: number; life: number; r0: number; r1: number };
    let ripples: Ripple[] = [];
    const nextRipple = fish.map((_, i) => 0.8 + i * 1.3 + Math.random());

    const spawnFishRipple = (f: Fish) => {
      const tail = f.spine[SEG - 1];
      const before = f.spine[SEG - 4];
      const d = Math.hypot(tail.x - before.x, tail.y - before.y) || 1;
      ripples.push({
        x: tail.x + ((tail.x - before.x) / d) * 4 * k0,
        y: tail.y + ((tail.y - before.y) / d) * 4 * k0,
        born: now,
        life: 1.9 + Math.random() * 0.5,
        // ukuran riak mengikuti skala ikan (diameter akhir ±115-150px desktop)
        r0: 6 * Math.max(0.55, k0),
        r1: (20 + Math.random() * 6) * Math.max(0.55, k0),
      });
    };

    const updateRipples = () => {
      fish.forEach((f, i) => {
        if (now >= nextRipple[i]) {
          spawnFishRipple(f);
          nextRipple[i] = now + 1.5 + Math.random() * 1.5;
        }
      });
      ripples = ripples.filter((r) => now - r.born < r.life);
    };

    const drawRipples = (dark: boolean) => {
      for (const r of ripples) {
        const t = (now - r.born) / r.life;
        if (t < 0 || t > 1) continue;
        // mengembang melambat di akhir, paling jelas di awal-tengah umur
        const rad = r.r0 + (r.r1 - r.r0) * (1 - (1 - t) * (1 - t));
        ctx.globalAlpha = Math.sin(Math.PI * Math.pow(t, 0.8)) * 0.9;
        ctx.fillStyle = dark ? "#5a78a0" : "#bed2f5";
        for (let a = 0; a < Math.PI * 2; a += 1.6 / rad) {
          ctx.fillRect(Math.round(r.x + Math.cos(a) * rad), Math.round(r.y + Math.sin(a) * rad), 1, 1);
        }
      }
      ctx.globalAlpha = 1;
    };

    const onClick = (e: MouseEvent) => {
      if (e.detail === 0) return; // klik dari keyboard
      // Klik navbar/sidebar (dan elemen interaktif lain: tautan, tombol,
      // kolom isian, popup) tidak memanggil ikan — ikan hanya datang
      // kalau area halaman biasa yang diklik.
      const el = e.target instanceof Element ? e.target : null;
      if (
        el?.closest(
          ".ff-top, .ff-bottom, .ff-drawer, .ff-overlay, header, nav, aside, a, button, input, textarea, select, label, [role='button'], .ann-backdrop",
        )
      ) {
        return;
      }
      const p = { x: e.clientX / PX, y: e.clientY / PX };
      lure = { ...p, until: now + 4 };
      ripples.push({ ...p, born: now, life: 2.2, r0: 6, r1: 38 });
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
            const colored = n > 0.35; // bercak warna besar di badan putih
            color = colored ? c.patch : c.body;
            const row = Math.floor(u * 22);
            const scale = u > 0.2 && Math.abs(v) < 0.8 && (u * 22) % 1 < 0.3 && Math.floor(v * 4 + (row % 2) * 0.5) % 2 === 0;
            if (scale) color = colored ? c.patchDark : c.shade;
            if (colored && !scale && v > -0.45 && v < -0.1) color = c.light; // kilau punggung
            if (Math.abs(v) > 0.86) color = c.dark; // outline hitam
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
        ctx.fillStyle = f.c.shade;
        for (const e of edge) {
          for (let t = 0.25; t < 1; t += 0.07) {
            ctx.fillRect(Math.round(root.x + (e.x - root.x) * t), Math.round(root.y + (e.y - root.y) * t), 1, 1);
          }
        }
        ctx.globalAlpha = 1;
      };

      ctx.globalAlpha = 0.12;
      ctx.translate(3, 4);
      drawBody(f, true);
      ctx.translate(-3, -4);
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
      poly([at(8, 0, 0), at(11, 0, 2.5), at(16, 0, 0.8), at(17, 0, 0), at(12, 0, 0)], f.c.patchDark);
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
        // Mata kecil hitam polos 2x2 (tanpa putih mata & kilau, dulu 4x4 krem).
        const e = at(2, 0, d * 5);
        const x = Math.round(e.x);
        const y = Math.round(e.y);
        ctx.fillStyle = "#000000";
        ctx.fillRect(x, y, 2, 2);
      }
      drawHat(at(3, 0, 0));
    };

    // topi selalu tegak (tidak ikut berputar) supaya bentuknya tetap terbaca
    const drawHat = (head: Pt) => {
      const hat = HATS[document.documentElement.dataset.season ?? ""];
      if (!hat) return;
      const size = Math.max(1, Math.round(k0 * 3));
      const left = Math.round(head.x - (hat[0].length * size) / 2);
      const top = Math.round(head.y - hat.length * size);
      // garis tepi gelap supaya bagian putih tidak menyatu dengan badan ikan
      ctx.fillStyle = "#14161c";
      hat.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          if (HAT_COLORS[ch]) ctx.fillRect(left + x * size - 1, top + y * size - 1, size + 2, size + 2);
        });
      });
      hat.forEach((row, y) => {
        [...row].forEach((ch, x) => {
          const color = HAT_COLORS[ch];
          if (!color) return;
          ctx.fillStyle = color;
          ctx.fillRect(left + x * size, top + y * size, size, size);
        });
      });
    };


    const render = (dt: number) => {
      const dark = document.documentElement.classList.contains("dark");
      ctx.clearRect(0, 0, W, H);
      updateRipples();
      drawRipples(dark);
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
