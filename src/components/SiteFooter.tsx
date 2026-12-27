import { Link } from "@tanstack/react-router";

import {
  FAVICON_URL,
  SELECTION_HASHTAG,
  SITE_DESCRIPTION,
  SITE_NAME,
  SITE_VERSION,
  WA_URL_SELECTION,
} from "../lib/site-config";
import { useI18n } from "../lib/i18n";

/**
 * Footer untuk SEMUA halaman: profil singkat komunitas, kolom tautan, dan kredit pembuat.
 * Nama pembuat diambil dari CREATOR_NAME (src/lib/site-config.ts).
 */
export function SiteFooter() {
  const { t } = useI18n();

  return (
    <footer className="site-footer">
      <div className="site-footer-inner">
        <div className="site-footer-about">
          <div className="site-brand">
            <img src={FAVICON_URL} alt="" width={32} height={32} className="site-brand-logo" />
            <span className="site-brand-name">{SITE_NAME}</span>
          </div>
          <p>{SITE_DESCRIPTION}</p>
        </div>

        <div>
          <h3 className="site-footer-title">Jelajahi</h3>
          <ul className="site-footer-list">
            <li><Link to="/">{t.nav.home}</Link></li>
            <li><Link to="/generations">{t.nav.generations}</Link></li>
            <li><Link to="/leaderboard">{t.nav.leaderboard}</Link></li>
            <li><Link to="/panduan">{t.nav.guide}</Link></li>
            <li><Link to="/tentang">{t.nav.readme}</Link></li>
            <li><Link to="/faq">{t.nav.faq}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="site-footer-title">Komunitas</h3>
          <ul className="site-footer-list">
            <li><Link to="/join">{t.common.joinNow}</Link></li>
            <li>
              <a href={WA_URL_SELECTION} target="_blank" rel="noopener noreferrer">
                Grup WhatsApp seleksi
              </a>
            </li>
            <li>
              <a
                href={`https://www.tiktok.com/tag/${SELECTION_HASHTAG}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                #{SELECTION_HASHTAG} di TikTok
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="site-footer-bar">
        <span>
          © {new Date().getFullYear()} {SITE_NAME}
        </span>
        <span>
          <strong>{t.home.footer}</strong> · {SITE_VERSION}
        </span>
      </div>
    </footer>
  );
}
