import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import { Menu, X, Sun, Moon, Globe, ExternalLink } from 'lucide-react';
import { ZeraLogo } from './ZeraLogo';
import { useAppContext } from '../i18n/I18nContext';
import { apiMeta } from '../lib/apiData';

export function Header() {
  const { locale, setLocale, t, theme, toggleTheme } = useAppContext();
  const [menuOpen, setMenuOpen] = useState(false);

  const navLinks = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/docs', label: t.nav.docs, end: false },
    { to: '/stdlib', label: t.nav.stdlib, end: false },
    { to: '/playground', label: t.nav.playground, end: true },
    { to: '/packages', label: t.nav.packages, end: true },
  ];

  return (
    <header className="site-header">
      <div className="header-inner">
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/" className="brand-link" onClick={() => setMenuOpen(false)}>
            <ZeraLogo size={28} />
            <span>{t.siteName}</span>
          </Link>
          <span className="version-tag">v{apiMeta.version}</span>
        </div>

        <nav className={`main-nav ${menuOpen ? 'open' : ''}`} aria-label={locale === 'ar' ? 'التنقل الرئيسي' : 'Main navigation'}>
          {navLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              {item.label}
            </NavLink>
          ))}
          <a
            href={apiMeta.repoUrl}
            target="_blank"
            rel="noreferrer"
            className="nav-item"
            style={{ display: 'inline-flex', alignItems: 'center', gap: '5px' }}
          >
            <span>{t.nav.github}</span>
            <ExternalLink size={12} />
          </a>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={() => setLocale(locale === 'en' ? 'ar' : 'en')}
            aria-label="Switch language"
          >
            <Globe size={14} />
            <span>{t.actions.switchLang}</span>
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={t.actions.toggleTheme}
            title={t.actions.toggleTheme}
          >
            {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
          </button>

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((o) => !o)}
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>
    </header>
  );
}
