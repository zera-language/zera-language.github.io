import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AppProvider } from './i18n/I18nContext';
import { Header } from './components/Header';
import { Footer } from './components/Footer';
import { HomePage } from './pages/HomePage';
import { getRouteSeoMeta } from './lib/routeMeta';

const DocsPage = lazy(() => import('./pages/DocsPage').then((m) => ({ default: m.DocsPage })));
const StdlibPage = lazy(() => import('./pages/StdlibPage').then((m) => ({ default: m.StdlibPage })));
const PlaygroundPage = lazy(() =>
  import('./pages/PlaygroundPage').then((m) => ({ default: m.PlaygroundPage }))
);
const PackagesPage = lazy(() =>
  import('./pages/PackagesPage').then((m) => ({ default: m.PackagesPage }))
);
const ReleasesPage = lazy(() =>
  import('./pages/ReleasesPage').then((m) => ({ default: m.ReleasesPage }))
);

function RouteLoading() {
  return (
    <div className="container" style={{ paddingBlock: '48px', color: 'var(--text-muted)' }}>
      Loading...
    </div>
  );
}

function DocumentTitleSync() {
  const { pathname } = useLocation();
  useEffect(() => {
    const meta = getRouteSeoMeta(pathname);
    document.title = meta.title;
  }, [pathname]);
  return null;
}

export function App() {
  const basename = import.meta.env.BASE_URL.replace(/\/$/, '') || '/';

  return (
    <AppProvider>
      <BrowserRouter basename={basename}>
        <DocumentTitleSync />
        <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column' }}>
          <Header />
          <div style={{ flex: 1 }}>
            <Suspense fallback={<RouteLoading />}>
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/docs" element={<Navigate to="/docs/intro/what-is-zera" replace />} />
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
            </Suspense>
          </div>
          <Footer />
        </div>
      </BrowserRouter>
    </AppProvider>
  );
}
export default App;
