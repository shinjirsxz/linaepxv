import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Layers, UserPlus, Trophy, Menu, X, Moon, Sun } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { OFFICIAL_LINKS, SELECTION_HASHTAG, SITE_NAME, WA_URL_SELECTION } from "../lib/site-config";

/**
 * Navigasi ala docs.slvf67.xyz: navbar atas datar bergaris hairline,
 * sidebar kiri transparan di desktop (ikan koi terlihat berenang di
 * belakangnya), drawer yang sama isinya di HP, dan bottom-nav HP.
 * Klik di semua permukaan ini tidak memanggil ikan (lihat KoiPond).
 */
export function SiteNav() {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  const pathname = useRouterState({ select: (s) => s.location.pathname });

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
    { to: "/tentang", label: t.nav.readme },
    { to: "/faq", label: t.nav.faq },
  ] as const;

  const groups = (
    <>
      <nav className="ff-group" aria-label="Menu">
        <p className="ff-group-title">
          Menu <span className="ff-group-count">{main.length}</span>
        </p>
        <div className="ff-group-items">
          {main.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={pathname === to ? "is-active" : ""}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
      <nav className="ff-group" aria-label="Community">
        <p className="ff-group-title">
          Community <span className="ff-group-count">{2 + OFFICIAL_LINKS.length}</span>
        </p>
        <div className="ff-group-items">
          <a href={WA_URL_SELECTION} target="_blank" rel="noopener noreferrer">
            Selection group
          </a>
          <a href={`https://www.tiktok.com/tag/${SELECTION_HASHTAG}`} target="_blank" rel="noopener noreferrer">
            #{SELECTION_HASHTAG} on TikTok
          </a>
          {OFFICIAL_LINKS.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </div>
      </nav>
      <nav className="ff-group" aria-label="More">
        <p className="ff-group-title">
          More <span className="ff-group-count">{info.length}</span>
        </p>
        <div className="ff-group-items">
          {info.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className={pathname === to ? "is-active" : ""}>
              {label}
            </Link>
          ))}
        </div>
      </nav>
    </>
  );

  return (
    <>
      <header className="ff-top">
        <Link to="/" className="ff-brand">
          {SITE_NAME}
          <span className="ff-brand-dot" aria-hidden />
        </Link>
        <nav className="ff-nav-desktop" aria-label="Main menu">
          {[...main, ...info].map(({ to, label }) => (
            <Link key={to} to={to} className={pathname === to ? "is-active" : ""}>
              {label}
            </Link>
          ))}
          {OFFICIAL_LINKS.map((l) => (
            <a key={l.url} href={l.url} target="_blank" rel="noopener noreferrer">{l.label}</a>
          ))}
        </nav>
        <button type="button" className="ff-iconbtn ff-theme-btn" data-theme-toggle aria-label="Toggle light/dark mode">
          <Moon size={18} className="icon-moon" />
          <Sun size={18} className="icon-sun" />
        </button>
        <button type="button" className="ff-iconbtn ff-menu-btn ml-auto" onClick={() => setOpen(true)} aria-label={t.nav.menu} aria-expanded={open}>
          <Menu size={18} />
        </button>
      </header>

      <aside className="ff-sidebar" aria-label="Sidebar">
        {groups}
      </aside>

      {open && (
        <div className="ff-overlay" onClick={() => setOpen(false)}>
          <aside className="ff-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ff-drawer-head">
              <strong>{t.nav.menu}</strong>
              <button type="button" className="ff-iconbtn" onClick={() => setOpen(false)} aria-label="Close menu">
                <X size={16} />
              </button>
            </div>
            {groups}
          </aside>
        </div>
      )}

      <nav className="ff-bottom" aria-label="Bottom menu">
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
