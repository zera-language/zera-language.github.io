import { Link } from 'react-router-dom';
import { ZeraLogo } from './ZeraLogo';
import { useAppContext } from '../i18n/I18nContext';
import { apiMeta } from '../lib/apiData';

export function Footer() {
  const { t, locale } = useAppContext();
  const isAr = locale === 'ar';

  return (
    <footer className="site-footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <ZeraLogo size={24} />
              <strong style={{ color: 'var(--text-primary)' }}>Zera {apiMeta.version}</strong>
            </div>
            <p style={{ margin: '0 0 8px', maxWidth: '38ch' }}>{t.tagline}</p>
            <p style={{ margin: 0, fontSize: '12.5px', color: 'var(--text-muted)' }}>
              {t.footer.licenseNote}
            </p>
          </div>

          <div>
            <h4 className="footer-heading">{t.footer.resources}</h4>
            <ul className="footer-links">
              <li><Link to="/docs/intro/what-is-zera">{isAr ? 'ما هي Zera؟' : 'What is Zera?'}</Link></li>
              <li><Link to="/docs/intro/first-program">{isAr ? 'البرنامج الأول' : 'Get Started'}</Link></li>
              <li><Link to="/docs/guide/variables">{isAr ? 'دليل اللغة' : 'Language Guide'}</Link></li>
              <li><Link to="/docs/embedding/setup-and-toolchain">{isAr ? 'التضمين في C/C++' : 'Embedding (C/C++)'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">{t.footer.reference}</h4>
            <ul className="footer-links">
              <li><Link to="/stdlib">{t.nav.stdlib}</Link></li>
              <li><Link to="/docs/builtins/global-functions">{isAr ? 'الدوال المدمجة' : 'Builtins & Methods'}</Link></li>
              <li><Link to="/docs/intro/grammar">{isAr ? 'قواعد اللغة' : 'Grammar & Reference'}</Link></li>
              <li><Link to="/docs/intro/architecture">{isAr ? 'نظرة على البنية' : 'Architecture'}</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="footer-heading">{t.footer.community}</h4>
            <ul className="footer-links">
              <li><Link to="/download">{t.nav.download}</Link></li>
              <li><Link to="/playground">{t.nav.playground}</Link></li>
              <li>
                <a href="https://github.com/zera-language/zera/releases" target="_blank" rel="noreferrer">
                  {isAr ? 'إصدارات GitHub' : 'GitHub Releases'}
                </a>
              </li>
              <li>
                <a href="https://github.com/zera-language/packages" target="_blank" rel="noreferrer">
                  {isAr ? 'مستودع الحزم' : 'Official Packages'}
                </a>
              </li>
              <li>
                <a href="https://github.com/zera-language/editors" target="_blank" rel="noreferrer">
                  {isAr ? 'إضافات المحررات' : 'Editor Extensions'}
                </a>
              </li>
              <li>
                <a href="https://t.me/zera_lang" target="_blank" rel="noreferrer">
                  {isAr ? 'مجموعة Zera على Telegram' : 'Zera Telegram Community'}
                </a>
              </li>
              <li>
                <a href="mailto:hariziriyadh@gmail.com">hariziriyadh@gmail.com</a>
              </li>
            </ul>
          </div>
        </div>

        <div className="footer-bottom">
          <span>{t.footer.author}</span>
          <span>
            Zera {apiMeta.version} ·{' '}
            {isAr
              ? 'النواة مغلقة المصدر مؤقتاً · الحزم والمحررات مفتوحة المصدر'
              : 'Proprietary Core (Open Source Planned) · Open-Source Packages & Editors'}
          </span>
        </div>
      </div>
    </footer>
  );
}
