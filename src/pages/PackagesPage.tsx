import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  Clock,
  ExternalLink,
  FileCode2,
  FolderGit2,
  Hammer,
  Package,
  Search,
} from 'lucide-react';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';
import { extractedPackages, packagesRepoUrl } from '../lib/apiData';

/** Planned registry & manifest contract for Zera Package Manager (`zpm`). */
export interface PackageManifest {
  name: string;
  version: string;
  description: string;
  author: string | { name: string; email?: string };
  license: string;
  repository?: {
    type?: string;
    url?: string;
    directory?: string;
  };
  homepage?: string;
  documentation?: string;
  zera?: {
    version?: string;
  };
  build?: {
    command: string;
    clean?: string;
    output?: Record<string, string>;
  };
  dependencies: Record<string, string>;
}

export function PackagesPage() {
  const { pkgName } = useParams();
  const { t, locale } = useAppContext();
  const isAr = locale === 'ar';
  const [query, setQuery] = useState('');

  const filteredPackages = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return extractedPackages;
    return extractedPackages.filter(
      (pkg) =>
        pkg.name.toLowerCase().includes(q) ||
        pkg.description.toLowerCase().includes(q) ||
        pkg.license.toLowerCase().includes(q)
    );
  }, [query]);

  const activePkg =
    extractedPackages.find((p) => p.name === pkgName) ||
    filteredPackages[0] ||
    extractedPackages[0];

  const depEntries = activePkg ? Object.entries(activePkg.dependencies || {}) : [];

  const installCmd = activePkg
    ? [
        `git clone ${packagesRepoUrl}.git`,
        ...(activePkg.build ? [`cd packages`, `${activePkg.build.command} -C ${activePkg.dir}`] : []),
      ].join('\n')
    : '';

  const runCmd = activePkg
    ? `# Unix / macOS\nZERA_PACKAGES_PATH=./packages zera -e "import ${activePkg.name}"\n\n# Windows PowerShell\n$env:ZERA_PACKAGES_PATH = "$PWD\\packages"\nzera.exe -e "import ${activePkg.name}"`
    : '';

  return (
    <div className="docs-shell">
      <aside className="docs-sidebar" style={{ display: 'block', position: 'static', height: 'auto' }}>
        <div className="docs-search-box">
          <Search size={14} className="docs-search-icon" />
          <input
            type="search"
            className="docs-search-input"
            placeholder={t.packages.searchPlaceholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.packages.searchPlaceholder}
          />
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-title">
            {t.nav.packages} ({extractedPackages.length})
          </div>
          {filteredPackages.length === 0 ? (
            <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', padding: '6px 10px' }}>
              {t.packages.noResults}
            </p>
          ) : (
            filteredPackages.map((pkg) => (
              <Link
                key={pkg.name}
                to={`/packages/${pkg.name}`}
                className={`sidebar-link ${activePkg?.name === pkg.name ? 'active' : ''}`}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '8px' }}>
                  <span><code style={{ fontSize: '13px' }}>{pkg.name}</code></span>
                  <span style={{ fontSize: '11px', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)' }}>
                    v{pkg.version}
                  </span>
                </div>
              </Link>
            ))
          )}
        </div>

        <div style={{ marginTop: '20px', paddingTop: '14px', borderTop: '1px solid var(--border)' }}>
          <a
            href={packagesRepoUrl}
            target="_blank"
            rel="noreferrer"
            className="source-badge"
            style={{ width: '100%', justifyContent: 'space-between' }}
          >
            <span>zera-language/packages</span>
            <ExternalLink size={12} />
          </a>
        </div>
      </aside>

      <main className="docs-main">
        <article className="docs-article">
          <div className="callout" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '22px' }}>
            <Clock size={17} color="var(--accent)" style={{ flexShrink: 0 }} />
            <div>
              <strong>{t.packages.badge}</strong>
              <div style={{ fontSize: '13px', color: 'var(--text-secondary)', marginTop: '2px' }}>
                {t.packages.noFakeNote}
              </div>
            </div>
          </div>

          {!activePkg ? (
            <div className="card">
              <h2>{t.packages.headline}</h2>
              <p>{t.packages.subtitle}</p>
            </div>
          ) : (
            <>
              <div className="breadcrumb">
                <Link to="/packages">{t.nav.packages}</Link>
                <span>/</span>
                <span style={{ color: 'var(--text-primary)' }}>{activePkg.name}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <Package size={26} color="var(--accent)" />
                <h1 style={{ margin: 0 }}>{activePkg.name}</h1>
                <span className="version-tag">v{activePkg.version}</span>
                <span className="version-tag">{activePkg.license}</span>
                {activePkg.zera?.version && (
                  <span className="version-tag">zera {activePkg.zera.version}</span>
                )}
              </div>

              <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '16px' }}>
                {activePkg.description}
              </p>

              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px', marginBottom: '24px' }}>
                <a
                  href={activePkg.repository.webUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="source-badge"
                >
                  <FolderGit2 size={12} />
                  <span>{activePkg.repository.directory}/</span>
                  <ExternalLink size={11} />
                </a>
                <a
                  href={activePkg.repository.manifestUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="source-badge"
                >
                  <FileCode2 size={12} />
                  <span>zpm.json</span>
                  <ExternalLink size={11} />
                </a>
                {activePkg.author?.name && (
                  <span className="source-badge" style={{ color: 'var(--text-secondary)' }}>
                    {isAr ? 'المطوّر:' : 'Author:'} {activePkg.author.name}
                  </span>
                )}
              </div>

              {/* Installation & Build */}
              <h2>{isAr ? 'التثبيت والاستخدام' : 'Installation & Usage'}</h2>
              <p>
                {isAr
                  ? 'يمكنك تثبيت الحزمة يدوياً من مستودع الحزم الرسمي حتى إطلاق أداة zpm:'
                  : 'Clone the official packages repository and build the native extension if required:'}
              </p>
              <ZeraCodeBlock code={installCmd} language="bash" fileName="terminal" />
              <ZeraCodeBlock code={runCmd} language="bash" fileName="ZERA_PACKAGES_PATH" />

              {activePkg.build && (
                <>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Hammer size={18} color="var(--accent)" />
                    <span>{isAr ? 'تفاصيل البناء (zpm.json)' : 'Build Configuration (zpm.json)'}</span>
                  </h2>
                  <p>
                    {isAr
                      ? `أمر البناء المستقبلي المخطط: zpm build ${activePkg.name}`
                      : `Planned CLI target: zpm build ${activePkg.name}`}
                  </p>
                  <div className="data-table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>{isAr ? 'المجال / المنصة' : 'Key / Platform'}</th>
                          <th>{isAr ? 'القيمة' : 'Value'}</th>
                        </tr>
                      </thead>
                      <tbody>
                        <tr>
                          <td><code className="inline-code">build.command</code></td>
                          <td><code className="inline-code">{activePkg.build.command}</code></td>
                        </tr>
                        {activePkg.build.clean && (
                          <tr>
                            <td><code className="inline-code">build.clean</code></td>
                            <td><code className="inline-code">{activePkg.build.clean}</code></td>
                          </tr>
                        )}
                        {activePkg.build.output &&
                          Object.entries(activePkg.build.output).map(([osName, artifact]) => (
                            <tr key={osName}>
                              <td><code className="inline-code">build.output.{osName}</code></td>
                              <td><code className="inline-code">{artifact}</code></td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {/* Dependencies */}
              <h2>{isAr ? 'الاعتماديات والتوافق' : 'Dependencies & Compatibility'}</h2>
              <div className="card" style={{ marginBottom: '20px' }}>
                <p style={{ marginBottom: '8px' }}>
                  <strong>{isAr ? 'إصدار Zera المطلوب:' : 'Required Zera Version:'}</strong>{' '}
                  <code className="inline-code">{activePkg.zera?.version || '>=1.0.0'}</code>
                </p>
                {depEntries.length === 0 ? (
                  <p style={{ margin: 0, color: 'var(--text-muted)' }}>
                    {isAr ? 'لا توجد اعتماديات خارجية في zpm.json.' : 'No external package dependencies declared in zpm.json.'}
                  </p>
                ) : (
                  <ul style={{ margin: '8px 0 0', paddingInlineStart: '20px' }}>
                    {depEntries.map(([depName, ver]) => (
                      <li key={depName}>
                        <code className="inline-code">{depName}</code>: <code className="inline-code">{String(ver)}</code>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Discovered Modules & Examples */}
              {(activePkg.modules.length > 0 || activePkg.examples.length > 0) && (
                <>
                  <h2>{isAr ? 'الوحدات والأمثلة المرفقة' : 'Included Modules & Examples'}</h2>
                  <div className="card-grid-2">
                    {activePkg.modules.length > 0 && (
                      <div className="card">
                        <h3>{isAr ? 'ملفات الوحدات (.zera)' : `Zera Modules (${activePkg.modules.length})`}</h3>
                        <ul className="footer-links" style={{ marginTop: '10px' }}>
                          {activePkg.modules.map((modFile: string) => (
                            <li key={modFile}>
                              <a
                                href={`${activePkg.repository.webUrl.replace('/tree/', '/blob/')}/${modFile}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <code style={{ fontSize: '12.5px' }}>{modFile}</code>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {activePkg.examples.length > 0 && (
                      <div className="card">
                        <h3>{isAr ? 'الأمثلة والألعاب' : `Examples (${activePkg.examples.length})`}</h3>
                        <ul className="footer-links" style={{ marginTop: '10px' }}>
                          {activePkg.examples.map((exFile: string) => (
                            <li key={exFile}>
                              <a
                                href={`${activePkg.repository.webUrl.replace('/tree/', '/blob/')}/${exFile}`}
                                target="_blank"
                                rel="noreferrer"
                              >
                                <code style={{ fontSize: '12.5px' }}>{exFile}</code>
                              </a>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </>
              )}

              {/* zpm.json Spec Reference */}
              <details style={{ marginTop: '28px' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {t.packages.plannedInterfaces}
                </summary>
                <div style={{ marginTop: '12px' }}>
                  <ZeraCodeBlock
                    language="text"
                    fileName="zpm.json"
                    code={JSON.stringify(
                      {
                        name: activePkg.name,
                        version: activePkg.version,
                        description: activePkg.description,
                        author: activePkg.author,
                        license: activePkg.license,
                        repository: {
                          type: activePkg.repository.type,
                          url: activePkg.repository.url,
                          directory: activePkg.repository.directory,
                        },
                        homepage: activePkg.homepage,
                        documentation: activePkg.documentation,
                        zera: activePkg.zera,
                        ...(activePkg.build ? { build: activePkg.build } : {}),
                        dependencies: activePkg.dependencies,
                      },
                      null,
                      2
                    )}
                  />
                </div>
              </details>
            </>
          )}
        </article>
      </main>
    </div>
  );
}
