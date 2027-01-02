import { StrictMode } from 'react';
import { renderToString } from 'react-dom/server';
import { Navigate, Route, Routes } from 'react-router-dom';
import { StaticRouter } from 'react-router-dom/server';
import { AppProvider } from './i18n/I18nContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { DocsPage } from './pages/DocsPage';
import { StdlibPage } from './pages/StdlibPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { PackagesPage } from './pages/PackagesPage';
import { ReleasesPage } from './pages/ReleasesPage';
import { getRouteSeoMeta, type RouteSeoMeta } from './lib/routeMeta';

export function renderRoute(url: string): { html: string; meta: RouteSeoMeta } {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';
  const normalizedUrl = url.startsWith('/') ? url : `/${url}`;
  const fullLocation = basename === '/' ? normalizedUrl : `${basename}${normalizedUrl === '/' ? '' : normalizedUrl}`;

  const html = renderToString(
    <StrictMode>
      <AppProvider>
        <StaticRouter basename={basename} location={fullLocation}>
          <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
            <Header />
            <div style={{ flex: 1 }}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/docs" element={<DocsPage />} />
                <Route path="/docs/*" element={<DocsPage />} />
                <Route path="/stdlib" element={<StdlibPage />} />
                <Route path="/stdlib/:modName" element={<StdlibPage />} />
                <Route path="/playground" element={<PlaygroundPage />} />
                <Route path="/download" element={<ReleasesPage />} />
                <Route path="/releases" element={<ReleasesPage />} />
                <Route path="/packages" element={<PackagesPage />} />
                <Route path="/packages/:pkgName" element={<PackagesPage />} />
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </div>
            <Footer />
          </div>
        </StaticRouter>
      </AppProvider>
    </StrictMode>
  );

  return {
    html,
    meta: getRouteSeoMeta(normalizedUrl),
  };
}
