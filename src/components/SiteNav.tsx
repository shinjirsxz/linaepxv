import { useEffect, useRef, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Layers, UserPlus, Trophy, Menu, X, BookOpen, Info, CircleHelp } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { SITE_NAME } from "../lib/site-config";

/* Gelembung kaca yang meluncur ke menu aktif, lalu "mengenyal" seperti cairan. */
function useLiquidBlob(pathname: string) {
  const ref = useRef<HTMLElement>(null);
  useEffect(() => {
    const nav = ref.current;
    const blob = nav?.querySelector<HTMLElement>(".lq-blob");
    if (!nav || !blob) return;
    const place = () => {
      const a = nav.querySelector<HTMLElement>("a.is-active");
      blob.style.opacity = a && a.offsetWidth ? "1" : "0";
      if (!a) return;
      blob.style.width = `${a.offsetWidth}px`;
      blob.style.height = `${a.offsetHeight}px`;
      blob.style.translate = `${a.offsetLeft}px ${a.offsetTop}px`;
    };
    place();
    if (!window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      blob.animate?.(
        [{ scale: "1 1" }, { scale: "1.35 .72" }, { scale: ".9 1.12" }, { scale: "1 1" }],
        { duration: 520, easing: "ease-out" },
      );
    }
    const ro = new ResizeObserver(place);
    ro.observe(nav);
    return () => ro.disconnect();
  }, [pathname]);
  return ref;
}

/* Riak kaca di titik sentuh untuk menu dan tombol. */
function useLiquidRipple() {
  useEffect(() => {
    const onDown = (e: PointerEvent) => {
      const el = (e.target as Element).closest<HTMLElement>(
        'a, button, summary, [role="tab"], .gen-card, .step-item, .rk-row-top, .rk-row-solid, .rk-row-flat',
      );
      if (!el || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      const dot = document.createElement("span");
      dot.className = "lq-ripple";
      dot.style.left = `${e.clientX}px`;
      dot.style.top = `${e.clientY}px`;
      document.body.appendChild(dot);
      window.setTimeout(() => dot.remove(), 650);
      const s = el.offsetWidth > 240 ? 0.975 : 0.92;
      el.animate?.([{ scale: "1" }, { scale: String(s) }, { scale: "1.02" }, { scale: "1" }], {
        duration: 420,
        easing: "ease-out",
      });
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);
}

export function SiteNav() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

  const topRef = useLiquidBlob(pathname);
  const dockRef = useLiquidBlob(pathname);
  useLiquidRipple();

  useEffect(() => setOpen(false), [pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const main = [
    { to: "/", label: t.nav.home, Icon: Home },
    { to: "/generations", label: t.nav.generations, Icon: Layers },
    { to: "/join", label: t.nav.join, Icon: UserPlus },
    { to: "/leaderboard", label: t.nav.leaderboard, Icon: Trophy },
  ] as const;
  const info = [
    { to: "/panduan", label: t.nav.guide, Icon: BookOpen },
    { to: "/tentang", label: t.nav.readme, Icon: Info },
    { to: "/faq", label: t.nav.faq, Icon: CircleHelp },
  ] as const;

  return (
    <>
      <header className="ff-top">
        <Link to="/" className="ff-brand">
          {SITE_NAME}
        </Link>
        <nav ref={topRef} className="ff-nav-desktop" aria-label="Menu utama">
          <span className="lq-blob" aria-hidden />
          {[...main, ...info].map(({ to, label, Icon }) => (
            <Link key={to} to={to} className={pathname === to ? "is-active" : ""}>
              <Icon size={15} /> {label}
            </Link>
          ))}
        </nav>
        <button type="button" className="ff-iconbtn ff-menu-btn ml-auto" onClick={() => setOpen(true)} aria-label={t.nav.menu} aria-expanded={open}>
          <Menu size={18} />
        </button>
      </header>

      {open && (
        <div className="ff-overlay" onClick={() => setOpen(false)}>
          <aside className="ff-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ff-drawer-head">
              <strong>{t.nav.menu}</strong>
              <button type="button" className="ff-iconbtn" onClick={() => setOpen(false)} aria-label="Tutup menu">
                <X size={16} />
              </button>
            </div>
            {[main, info].map((group, i) => (
              <nav key={i} className="ff-group">
                {group.map(({ to, label, Icon }) => (
                  <Link key={to} to={to} onClick={() => setOpen(false)} className={pathname === to ? "is-active" : ""}>
                    <Icon size={16} /> {label}
                  </Link>
                ))}
              </nav>
            ))}
          </aside>
        </div>
      )}

      <nav ref={dockRef} className="ff-bottom">
        <span className="lq-blob" aria-hidden />
        {main.map(({ to, label, Icon }) => (
          <Link key={to} to={to} className={pathname === to ? "is-active" : ""}>
            <Icon size={18} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
