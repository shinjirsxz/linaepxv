import { useEffect, useState } from "react";
import { Link, useRouterState } from "@tanstack/react-router";
import { Home, Layers, UserPlus, Trophy, Menu, X, Sun, BookOpen, Info, CircleHelp, Activity } from "lucide-react";
import { useI18n } from "../lib/i18n";
import { toggleTheme } from "../lib/theme";
import { FAVICON_URL, SITE_NAME } from "../lib/site-config";

export function SiteNav() {
  const { t, lang, setLang } = useI18n();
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
    { to: "/panduan", label: t.nav.guide, Icon: BookOpen },
    { to: "/tentang", label: t.nav.readme, Icon: Info },
    { to: "/faq", label: t.nav.faq, Icon: CircleHelp },
    { to: "/system", label: "Status", Icon: Activity },
  ] as const;

  return (
    <>
      <header className="ff-top">
        <Link to="/" className="ff-brand">
          <img src={FAVICON_URL} alt="" width={36} height={36} />
          {SITE_NAME}
        </Link>
        <button type="button" className="ff-iconbtn ml-auto" onClick={() => setLang(lang === "id" ? "en" : "id")} aria-label="Ganti bahasa">
          {lang.toUpperCase()}
        </button>
        <button type="button" className="ff-iconbtn" onClick={() => toggleTheme()} aria-label="Ganti tema">
          <Sun size={18} />
        </button>
        <button type="button" className="ff-iconbtn" onClick={() => setOpen(true)} aria-label={t.nav.menu} aria-expanded={open}>
          <Menu size={20} />
        </button>
      </header>

      {open && (
        <div className="ff-overlay" onClick={() => setOpen(false)}>
          <aside className="ff-drawer" onClick={(e) => e.stopPropagation()}>
            <div className="ff-drawer-head">
              <strong>{t.nav.menu}</strong>
              <button type="button" className="ff-iconbtn" onClick={() => setOpen(false)} aria-label="Tutup menu">
                <X size={18} />
              </button>
            </div>
            {[main, info].map((group, i) => (
              <nav key={i} className="ff-group">
                {group.map(({ to, label, Icon }) => (
                  <Link key={to} to={to} onClick={() => setOpen(false)} className={pathname === to ? "is-active" : ""}>
                    <Icon size={18} /> {label}
                  </Link>
                ))}
              </nav>
            ))}
          </aside>
        </div>
      )}

      <nav className="ff-bottom">
        {[...main, info[3]].map(({ to, label, Icon }) => (
          <Link key={to} to={to} className={pathname === to ? "is-active" : ""}>
            <Icon size={20} />
            <span>{label}</span>
          </Link>
        ))}
      </nav>
    </>
  );
}
