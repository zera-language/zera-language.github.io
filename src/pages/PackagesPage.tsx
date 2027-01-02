import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  Boxes,
  ExternalLink,
  FileCode2,
  FolderGit2,
  Hammer,
  Package,
  Search,
  Terminal,
} from 'lucide-react';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';
import { extractedPackages, packagesRepoUrl } from '../lib/apiData';

/** Registry & manifest contract for Zera Package Manager (`zpm`). */
export interface PackageManifest {
  name: string;
  version: string;
  type?: 'zera' | 'native';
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

const LATEST_LIMIT = 6;

function renderInlineText(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*)/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return <code key={idx} className="inline-code">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    return <span key={idx}>{part}</span>;
  });
}

function PackageReadme({ markdown }: { markdown: string }) {
  const lines = markdown.replace(/\r\n/g, '\n').split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed || trimmed === '---') {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('# ')) {
      i += 1;
      continue;
    }

    if (trimmed.startsWith('```')) {
      const lang = trimmed.slice(3).trim() || 'text';
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith('```')) {
        codeLines.push(lines[i]);
        i += 1;
      }
      i += 1;
      const mappedLang = lang === 'zera' ? 'zera' : lang === 'bash' || lang === 'sh' ? 'bash' : 'text';
      elements.push(
        <ZeraCodeBlock
          key={`code-${i}`}
          code={codeLines.join('\n')}
          language={mappedLang}
          lineNumbers={codeLines.length > 1}
        />
      );
      continue;
    }

    const hMatch = trimmed.match(/^(#{2,6})\s+(.+)$/);
    if (hMatch) {
      const level = hMatch[1].length;
      if (level === 2) {
        elements.push(<h2 key={`h2-${i}`}>{renderInlineText(hMatch[2])}</h2>);
      } else {
        elements.push(<h3 key={`h3-${i}`} style={{ marginTop: '20px', marginBottom: '10px' }}>{renderInlineText(hMatch[2])}</h3>);
      }
      i += 1;
      continue;
    }

    if (trimmed.startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+(?:\|[\s:-]*)*$/.test(lines[i + 1].trim())) {
      const parseRow = (rowStr: string) =>
        rowStr
          .trim()
          .replace(/^\|/, '')
          .replace(/\|$/, '')
          .split('|')
          .map((c) => c.trim());
      const headers = parseRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) {
        rows.push(parseRow(lines[i]));
        i += 1;
      }
      elements.push(
        <div key={`tbl-${i}`} className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>{headers.map((h, idx) => <th key={idx}>{renderInlineText(h)}</th>)}</tr>
            </thead>
            <tbody>
              {rows.map((row, r) => (
                <tr key={r}>{row.map((cell, c) => <td key={c}>{renderInlineText(cell)}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    if (trimmed.startsWith('- ')) {
      const items: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith('- ')) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      elements.push(
        <ul key={`ul-${i}`}>
          {items.map((item, idx) => <li key={idx}>{renderInlineText(item)}</li>)}
        </ul>
      );
      continue;
    }

    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !lines[i].trim().startsWith('```') &&
      !lines[i].trim().startsWith('- ') &&
      lines[i].trim() !== '---' &&
      !(lines[i].trim().startsWith('|') && i + 1 < lines.length && /^\|[\s:-]+(?:\|[\s:-]*)*$/.test(lines[i + 1].trim())) &&
      !/^#{1,6}\s+/.test(lines[i].trim())
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      elements.push(<p key={`p-${i}`}>{renderInlineText(paraLines.join(' '))}</p>);
    } else {
      i += 1;
    }
  }

  return <section className="pkg-readme-doc" dir="ltr">{elements}</section>;
}

export function PackagesPage() {
  const { pkgName } = useParams();
  const { t, locale } = useAppContext();
  const isAr = locale === 'ar';
  const [query, setQuery] = useState('');

  // `/packages` renders the ZPM landing page; `/packages/all` or `/packages/:pkgName` opens the explorer.
  const isLanding = !pkgName;
  const isBrowseAll = pkgName === 'all';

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

  if (isLanding) {
    const latestPackages = extractedPackages.slice(0, LATEST_LIMIT);
    const cliQuickStart = [
      'zpm help                              # Show all commands and usage',
      'zpm version                           # Show zpm and Zera versions',
      'zpm init [name]                       # Create zpm.json in the current project',
      'zpm create <name> --type zera         # Scaffold a pure Zera package',
      'zpm create <name> --type native       # Scaffold a native C package',
      'zpm install [-g] [package]            # Install locally or globally (add/i)',
      'zpm remove [-g] <package>             # Uninstall locally or globally (rm/uninstall)',
      'zpm update [-g] [package]             # Re-fetch and rebuild packages (up)',
      'zpm build [-g] [--clean] [package]   # Verify dependencies and build',
      'zpm clean [-g] [package]             # Clean native build outputs',
      'zpm list [-g]                         # List installed packages (alias: ls)',
      'zpm search [query]                    # Search the official registry',
      'zpm validate [dir]                   # Validate a zpm.json manifest',
      'zpm run <script.zera>                # Run a Zera script with this toolchain',
      'zpm env [status|install|uninstall]   # Manage Zera PATH and ZERA_HOME',
    ].join('\n');

    return (
      <div>
        {/* ZPM Landing Hero */}
        <section className="hero">
          <div className="container" style={{ maxWidth: '1040px' }}>
            <div className="hero-eyebrow">
              <Package size={18} />
              <span>ZERA PACKAGE MANAGER (ZPM)</span>
            </div>
            <h1>
              {isAr
                ? 'مدير حزم Zera الرسمي'
                : 'The official Zera Package Manager.'}
            </h1>
            <p className="hero-lead" style={{ maxWidth: '64ch' }}>
              {isAr
                ? 'تتيح لك أداة zpm إنشاء المشاريع والحزم بنوعيها، وتثبيت الحزم داخل zera_packages/، وبناء إضافات C الأصلية تلقائياً.'
                : 'Create projects and typed packages, fetch dependencies into ./zera_packages/, and build native C extensions automatically with your active Zera toolchain.'}
            </p>
            <div className="hero-cta" style={{ marginBottom: 0 }}>
              <Link to="/packages/all" className="btn btn-primary">
                <Boxes size={15} />
                <span>{isAr ? `عرض كل الحزم (${extractedPackages.length})` : `View All Packages (${extractedPackages.length})`}</span>
                <ArrowRight size={15} />
              </Link>
              <Link to="/docs/embedding/native-plugins-and-packages" className="btn">
                <BookOpen size={15} />
                <span>{isAr ? 'دليل بناء الحزم ونشرها' : 'Build & Publish Guide'}</span>
              </Link>
              <a href={packagesRepoUrl} target="_blank" rel="noreferrer" className="btn">
                <FolderGit2 size={15} />
                <span>GitHub Registry</span>
              </a>
            </div>
          </div>
        </section>

        {/* How to Use ZPM */}
        <section className="section">
          <div className="container" style={{ maxWidth: '1040px' }}>
            <div className="section-header">
              <h2>{isAr ? 'كيف تستخدم zpm في مشروعك' : 'How to Use zpm'}</h2>
              <p>
                {isAr
                  ? 'ثلاث خطوات بسيطة لإضافة أي حزمة واستخدامها داخل شيفرتك.'
                  : 'Three steps to add packages and import them cleanly in any Zera project.'}
              </p>
            </div>

            <div className="card-grid-2" style={{ marginBottom: '24px' }}>
              <div className="card">
                <h3>1. {isAr ? 'تهيئة المشروع' : 'Initialize'}</h3>
                <p>
                  {isAr
                    ? 'أنشئ ملف zpm.json لتعريف مشروعك واعتمادياته وإصدار اللغة المتوافق.'
                    : 'Create a project zpm.json manifest with zpm init my-app.'}
                </p>
              </div>
              <div className="card">
                <h3>2. {isAr ? 'إنشاء حزمة' : 'Create a Package'}</h3>
                <p>
                  {isAr
                    ? 'استخدم --type zera لحزمة مكتوبة بلغة Zera أو --type native لحزمة تحتوي على إضافة C وMakefile.'
                    : 'Use --type zera for a pure Zera package or --type native for a package with a C extension and Makefile.'}
                </p>
              </div>
              <div className="card">
                <h3>3. {isAr ? 'التثبيت الانتقائي' : 'Install Selectively'}</h3>
                <p>
                  {isAr
                    ? 'يقوم zpm install بتنزيل الحزمة المطلوبة وحدها إلى zera_packages/ وتحديث zpm.lock.'
                    : 'zpm install fetches only the requested package into ./zera_packages/ and runs native builds if configured.'}
                </p>
              </div>
              <div className="card">
                <h3>4. {isAr ? 'الاستيراد المباشر' : 'Import Directly'}</h3>
                <p>
                  {isAr
                    ? 'تتعرف لغة Zera تلقائياً على مجلد zera_packages/ عند تنفيذ import <name>.'
                    : 'Zera resolves zera_packages/ automatically upward from your script on import.'}
                </p>
              </div>
            </div>

            <ZeraCodeBlock code={cliQuickStart} language="bash" fileName="zpm CLI" />
          </div>
        </section>

        {/* Latest Packages */}
        <section className="section" style={{ borderBottom: 'none' }}>
          <div className="container" style={{ maxWidth: '1040px' }}>
            <div
              className="section-header"
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                alignItems: 'flex-end',
                justifyContent: 'space-between',
                gap: '16px',
              }}
            >
              <div>
                <h2>{isAr ? 'أحدث الحزم' : 'Latest Packages'}</h2>
                <p>
                  {isAr
                    ? 'أحدث الحزم الرسمية المتوفرة في سجل zera-language/packages.'
                    : 'Latest verified packages published in the official zera-language/packages catalog.'}
                </p>
              </div>
              <Link to="/packages/all" className="btn btn-primary">
                <span>{isAr ? 'عرض كل الحزم' : 'View All Packages'}</span>
                <ArrowRight size={15} />
              </Link>
            </div>

            <div className="card-grid-2">
              {latestPackages.map((pkg) => (
                <div
                  key={pkg.name}
                  className="card"
                  style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: '12px' }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', marginBottom: '8px' }}>
                      <h3 style={{ margin: 0 }}>
                        <Package size={16} color="var(--accent)" />
                        <Link to={`/packages/${pkg.name}`} style={{ color: 'var(--text-primary)' }}>
                          {pkg.name}
                        </Link>
                      </h3>
                      <div style={{ display: 'flex', gap: '6px' }}>
                        <span className="version-tag">v{pkg.version}</span>
                        <span className="version-tag">{pkg.license}</span>
                      </div>
                    </div>
                    <p style={{ marginBottom: '12px' }}>{pkg.description}</p>
                  </div>

                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '10px' }}>
                    <code className="inline-code">zpm install {pkg.name}</code>
                    <Link to={`/packages/${pkg.name}`} style={{ fontSize: '13.5px', fontWeight: 500 }}>
                      {isAr ? 'تفاصيل الحزمة ←' : 'Package details →'}
                    </Link>
                  </div>
                </div>
              ))}
            </div>

            <div style={{ marginTop: '28px', display: 'flex', flexWrap: 'wrap', gap: '12px', alignItems: 'center' }}>
              <Link to="/packages/all" className="btn">
                <Boxes size={15} />
                <span>{isAr ? `عرض كل الحزم (${extractedPackages.length})` : `Browse All Packages (${extractedPackages.length})`}</span>
              </Link>
              <Link to="/docs/embedding/native-plugins-and-packages" className="btn">
                <Terminal size={15} />
                <span>{isAr ? 'تعلّم كيف تبني حزمة وتنشرها' : 'Learn how to create & publish a package'}</span>
              </Link>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const activePkg = isBrowseAll
    ? filteredPackages[0] || extractedPackages[0]
    : extractedPackages.find((p) => p.name === pkgName) || filteredPackages[0] || extractedPackages[0];

  const depEntries = activePkg ? Object.entries(activePkg.dependencies || {}) : [];
  const packageKind = activePkg?.type || (activePkg?.build ? 'native' : 'zera');

  const installCmd = activePkg
    ? `# Local project install (./zera_packages/)\nzpm install ${activePkg.name}\n\n# Global install (ZERA_PACKAGES_PATH or <zera>/packages/)\nzpm install -g ${activePkg.name}`
    : '';

  const usageCode = activePkg
    ? activePkg.name === 'raylib'
      ? `import raylib as rl\n\nrl.open(800, 450, "Game", 60)\nwhile rl.running():\n    rl.begin(rl.DARKBLUE)\n    rl.circle(400, 225, 30, rl.GOLD)\n    rl.endFrame()\nend\nrl.close()`
      : `import ${activePkg.name}\n\n# Installed in ./zera_packages/${activePkg.name} and resolved automatically by Zera`
    : '';

  return (
    <div className="docs-shell">
      <aside className="docs-sidebar" style={{ display: 'block', position: 'static', height: 'auto' }}>
        <div style={{ marginBottom: '12px' }}>
          <Link to="/packages" className="source-badge" style={{ width: '100%', justifyContent: 'center' }}>
            <ArrowLeft size={12} />
            <span>{isAr ? 'نظرة عامة على zpm' : 'zpm Overview'}</span>
          </Link>
        </div>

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
                <Link to="/packages/all">{isAr ? 'كل الحزم' : 'All'}</Link>
                <span>/</span>
                <span style={{ color: 'var(--text-primary)' }}>{activePkg.name}</span>
              </div>

              <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                <Package size={26} color="var(--accent)" />
                <h1 style={{ margin: 0 }}>{activePkg.name}</h1>
                <span className="version-tag">v{activePkg.version}</span>
                <span className="version-tag">{packageKind}</span>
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

              {/* Installation & Usage */}
              <h2>{isAr ? 'التثبيت والاستخدام' : 'Installation & Usage'}</h2>
              <p>
                {isAr
                  ? `ثبّت حزمة ${activePkg.name} وحدها داخل مجلد المشروع عبر مدير الحزم zpm (مع بناء الإضافة الأصلية تلقائياً عند الحاجة):`
                  : `Install ${activePkg.name} directly into ./zera_packages/ with zpm (fetches only this package and runs native builds automatically):`}
              </p>
              <ZeraCodeBlock code={installCmd} language="bash" fileName="terminal" />
              <ZeraCodeBlock code={usageCode} language="zera" fileName="main.zera" />

              {activePkg.build && (
                <>
                  <h2 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <Hammer size={18} color="var(--accent)" />
                    <span>{isAr ? 'تفاصيل البناء (zpm.json)' : 'Build Configuration (zpm.json)'}</span>
                  </h2>
                  <p>
                    {isAr
                      ? `يُنفّذ تلقائياً عند التثبيت أو عبر الأمر: zpm build ${activePkg.name}`
                      : `Executed automatically during install or manually via: zpm build ${activePkg.name}`}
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

              {/* Package Documentation (from README.md) */}
              {activePkg.readme && <PackageReadme markdown={activePkg.readme} />}

              {/* zpm.json Spec Reference */}
              <details style={{ marginTop: '28px' }}>
                <summary style={{ cursor: 'pointer', fontWeight: 600, color: 'var(--text-secondary)' }}>
                  {t.packages.plannedInterfaces}
                </summary>
                <div style={{ marginTop: '12px' }}>
                  <ZeraCodeBlock
                    language="json"
                    fileName="zpm.json"
                    code={JSON.stringify(
                      {
                        name: activePkg.name,
                        version: activePkg.version,
                        type: packageKind,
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
