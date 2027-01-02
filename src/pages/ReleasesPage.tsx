import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  FolderGit2,
  RefreshCw,
  ShieldCheck,
  Terminal,
} from 'lucide-react';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';
import {
  extractedReleases,
  releasesApiUrl,
  releasesGeneratedAt,
  releasesRepoUrl,
} from '../lib/apiData';

export interface ReleaseAsset {
  name: string;
  size: number;
  downloadCount: number;
  downloadUrl: string;
  contentType: string;
}

export interface ReleaseEntry {
  tagName: string;
  name: string;
  publishedAt: string;
  prerelease: boolean;
  htmlUrl: string;
  body: string;
  assets: ReleaseAsset[];
}

function formatBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatDate(iso: string, locale: 'en' | 'ar'): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso.slice(0, 10);
  try {
    return d.toLocaleDateString(locale === 'ar' ? 'ar-DZ' : 'en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return iso.slice(0, 10);
  }
}

function detectAssetPlatform(name: string, isAr: boolean): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.sha256')) return isAr ? 'بصمة التحقق SHA-256' : 'SHA-256 Checksum';
  if (lower.includes('linux')) {
    if (lower.includes('arm64') || lower.includes('aarch64')) return 'Linux (arm64 .tar.gz)';
    return 'Linux (x64 .tar.gz)';
  }
  if (lower.includes('macos') || lower.includes('darwin')) {
    if (lower.includes('arm64')) return 'macOS (Apple Silicon arm64)';
    return 'macOS (Intel x64)';
  }
  if (lower.endsWith('.exe')) {
    return lower.includes('x86') ? 'Windows x86 (Installer)' : 'Windows x64 (Installer)';
  }
  if (lower.endsWith('.zip')) {
    return lower.includes('x86') ? 'Windows x86 (Portable)' : 'Windows x64 (Portable)';
  }
  return isAr ? 'حزمة إصدار' : 'Release Asset';
}

function renderReleaseInline(text: string) {
  const parts = text.split(/(`[^`]+`|\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\))/g);
  return parts.map((part, idx) => {
    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return <code key={idx} className="inline-code">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return <strong key={idx}>{part.slice(2, -2)}</strong>;
    }
    const linkMatch = part.match(/^\[([^\]]+)\]\((https?:\/\/[^)]+)\)$/);
    if (linkMatch) {
      return (
        <a key={idx} href={linkMatch[2]} target="_blank" rel="noreferrer">
          {linkMatch[1]}
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

function ReleaseBody({ body }: { body: string }) {
  if (!body.trim()) return null;
  const lines = body.replace(/\r\n/g, '\n').split('\n');
  const nodes: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const trimmed = lines[i].trim();
    if (!trimmed) {
      i += 1;
      continue;
    }
    const heading = trimmed.match(/^#{1,4}\s+(.+)$/);
    if (heading) {
      nodes.push(
        <h4 key={`h-${i}`} style={{ marginTop: '14px', marginBottom: '6px' }}>
          {renderReleaseInline(heading[1])}
        </h4>
      );
      i += 1;
      continue;
    }
    if (trimmed.startsWith('- ') || trimmed.startsWith('* ')) {
      const items: string[] = [];
      while (i < lines.length && (lines[i].trim().startsWith('- ') || lines[i].trim().startsWith('* '))) {
        items.push(lines[i].trim().slice(2));
        i += 1;
      }
      nodes.push(
        <ul key={`ul-${i}`} style={{ margin: '6px 0 12px', paddingInlineStart: '20px' }}>
          {items.map((item, idx) => (
            <li key={idx} style={{ marginBottom: '4px' }}>{renderReleaseInline(item)}</li>
          ))}
        </ul>
      );
      continue;
    }
    nodes.push(
      <p key={`p-${i}`} style={{ margin: '6px 0', color: 'var(--text-secondary)' }}>
        {renderReleaseInline(trimmed)}
      </p>
    );
    i += 1;
  }

  return <div dir="ltr">{nodes}</div>;
}

export function ReleasesPage() {
  const { locale } = useAppContext();
  const isAr = locale === 'ar';

  const [releases, setReleases] = useState<ReleaseEntry[]>(extractedReleases as ReleaseEntry[]);
  const [syncState, setSyncState] = useState<'snapshot' | 'syncing' | 'live' | 'offline'>('snapshot');

  const fetchLiveReleases = useCallback(async () => {
    setSyncState('syncing');
    try {
      const res = await fetch(releasesApiUrl, {
        headers: { Accept: 'application/vnd.github+json' },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      if (!Array.isArray(payload)) throw new Error('Invalid GitHub Releases payload');

      const mapped: ReleaseEntry[] = payload
        .filter((r: any) => !r.draft)
        .map((r: any) => ({
          tagName: r.tag_name || '',
          name: r.name || r.tag_name || '',
          publishedAt: r.published_at || r.created_at || '',
          prerelease: Boolean(r.prerelease),
          htmlUrl: r.html_url || `${releasesRepoUrl}/releases`,
          body: r.body || '',
          assets: Array.isArray(r.assets)
            ? r.assets.map((a: any) => ({
                name: a.name || '',
                size: Number(a.size || 0),
                downloadCount: Number(a.download_count || 0),
                downloadUrl: a.browser_download_url || '',
                contentType: a.content_type || 'application/octet-stream',
              }))
            : [],
        }));

      setReleases(mapped);
      setSyncState('live');
    } catch {
      setSyncState('offline');
    }
  }, []);

  useEffect(() => {
    fetchLiveReleases();
  }, [fetchLiveReleases]);

  const latest = useMemo(
    () => releases.find((r) => !r.prerelease) || releases[0] || null,
    [releases]
  );

  const primaryAssets = useMemo(() => {
    if (!latest) return [];
    return latest.assets.filter((a) => !a.name.toLowerCase().endsWith('.sha256'));
  }, [latest]);

  const verifySnippet = latest
    ? [
        '# Windows PowerShell (verify SHA-256)',
        `Get-FileHash .\\${primaryAssets[0]?.name || 'Zera-1.0.0-x64-Portable.zip'} -Algorithm SHA256`,
        '',
        '# Linux / macOS (.tar.gz)',
        'sha256sum -c *.sha256   # or: shasum -a 256 -c *.sha256',
      ].join('\n')
    : '';

  return (
    <div>
      {/* Hero */}
      <section className="hero">
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div className="hero-eyebrow">
            <Download size={18} />
            <span>{isAr ? 'الإصدارات الرسمية لـ ZERA' : 'OFFICIAL ZERA RELEASES'}</span>
          </div>
          <h1>
            {isAr
              ? 'تنزيل أحدث إصدارات لغة Zera'
              : 'Download official Zera releases.'}
          </h1>
          <p className="hero-lead" style={{ maxWidth: '66ch' }}>
            {isAr
              ? 'تتم مزامنة هذه الصفحة مباشرة مع مستودع الإصدارات الرسمي zera-language/zera. تضم التوزيعات المثبّتة برنامج التشغيل zera ومدير الحزم zpm والمكتبة القياسية وترويسة zera.h مع المكتبات الديناميكية لبناء الحزم والتضمين.'
              : 'Synchronized directly with github.com/zera-language/zera. Every distribution bundles the zera CLI, zpm package manager, 12-module standard library, plus include/zera.h and runtime shared/import libraries for native addons and C embedding.'}
          </p>

          <div className="hero-cta" style={{ marginBottom: '12px' }}>
            {primaryAssets[0] ? (
              <a href={primaryAssets[0].downloadUrl} className="btn btn-primary">
                <Download size={15} />
                <span>
                  {isAr
                    ? `تنزيل ${latest?.tagName} (${primaryAssets[0].name})`
                    : `Download ${latest?.tagName} (${primaryAssets[0].name})`}
                </span>
              </a>
            ) : (
              <a href={`${releasesRepoUrl}/releases`} target="_blank" rel="noreferrer" className="btn btn-primary">
                <Download size={15} />
                <span>{isAr ? 'تصفح الإصدارات على GitHub' : 'Browse Releases on GitHub'}</span>
              </a>
            )}
            <a href={`${releasesRepoUrl}/releases`} target="_blank" rel="noreferrer" className="btn">
              <FolderGit2 size={15} />
              <span>GitHub Releases</span>
              <ExternalLink size={14} />
            </a>
            <button type="button" className="btn" onClick={fetchLiveReleases} disabled={syncState === 'syncing'}>
              <RefreshCw size={14} />
              <span>{isAr ? 'تحديث من GitHub' : 'Refresh from GitHub'}</span>
            </button>
          </div>

          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
            {syncState === 'live' && (isAr ? 'متزامن مباشرة مع GitHub Releases API.' : 'Synced live from GitHub Releases API.')}
            {syncState === 'syncing' && (isAr ? 'جارٍ التحقق من أحدث الإصدارات على GitHub...' : 'Checking GitHub Releases for latest updates...')}
            {(syncState === 'snapshot' || syncState === 'offline') && (
              isAr
                ? `يعرض آخر لقطة محفوظة (${formatDate(releasesGeneratedAt, locale)}).`
                : `Showing latest verified release snapshot (${formatDate(releasesGeneratedAt, locale)}).`
            )}
          </p>
        </div>
      </section>

      {/* Licensing notice */}
      <section className="section">
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div
            style={{
              padding: '18px 22px',
              borderRadius: '12px',
              border: '1px solid var(--border-subtle)',
              background: 'var(--bg-surface)',
              display: 'flex',
              flexDirection: 'column',
              gap: '8px',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontWeight: 600 }}>
              <ShieldCheck size={18} style={{ color: 'var(--accent)' }} />
              <span>{isAr ? 'نموذج الترخيص والتوزيع' : 'Distribution & Licensing Model'}</span>
            </div>
            <p style={{ margin: 0, color: 'var(--text-secondary)', fontSize: '14.5px', lineHeight: 1.6 }}>
              {isAr
                ? 'نواة لغة Zera مغلقة المصدر حالياً وتُوزّع كثنائيات جاهزة (وسيتم فتح مصدرها للعموم مستقبلاً عند اكتمال استقرارها). كما تشمل الحزم المثبتة مجلد include/zera.h والمكتبات المشتركة (zera.dll وlibzera.dll.a وlibzera.so وlibzera.dylib) لتعمل الحزم الأصلية والتضمين دون الحاجة لسورس النواة. وتبقى الحزم الرسمية وإضافات المحررات مفتوحة المصدر.'
                : 'Zera Core binaries are currently proprietary software while the core language stabilizes (full open-source release is planned once stable). Official packages bundle include/zera.h and runtime shared/import libraries (zera.dll, libzera.dll.a, libzera.so, libzera.dylib) so C embedding and zpm native addons work cleanly without core source. Packages and editor extensions are open source.'}
            </p>
          </div>
        </div>
      </section>

      {/* Latest & All Releases */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div className="section-header">
            <h2>{isAr ? `سجل الإصدارات (${releases.length})` : `Published Releases (${releases.length})`}</h2>
            <p>
              {isAr
                ? 'اختر الحزمة المناسبة لنظام تشغيلك، وتحقق من البصمة الرقمية SHA-256 قبل التشغيل.'
                : 'Download binaries for your platform and verify integrity with the published SHA-256 checksum.'}
            </p>
          </div>

          {releases.length === 0 ? (
            <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'لا توجد إصدارات منشورة محلياً بعد. يمكنك مراجعة صفحة الإصدارات مباشرة على GitHub.'
                  : 'No published releases found yet. Visit the GitHub Releases page directly.'}
              </p>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {releases.map((rel, index) => (
                <article
                  key={rel.tagName}
                  style={{
                    padding: '24px',
                    borderRadius: '14px',
                    border: index === 0 ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
                    background: 'var(--bg-surface)',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: '12px',
                      marginBottom: '12px',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                      <FileArchive size={20} style={{ color: 'var(--accent)' }} />
                      <h3 style={{ margin: 0 }}>{rel.name || rel.tagName}</h3>
                      <span className="version-tag">{rel.tagName}</span>
                      {index === 0 && !rel.prerelease && (
                        <span
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            fontSize: '12px',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: 'rgba(16, 185, 129, 0.14)',
                            color: '#10b981',
                            fontWeight: 600,
                          }}
                        >
                          <CheckCircle2 size={12} />
                          {isAr ? 'أحدث إصدار' : 'Latest'}
                        </span>
                      )}
                      {rel.prerelease && (
                        <span className="version-tag">{isAr ? 'تجريبي' : 'Pre-release'}</span>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', fontSize: '13px', color: 'var(--text-muted)' }}>
                      <span>{formatDate(rel.publishedAt, locale)}</span>
                      <a href={rel.htmlUrl} target="_blank" rel="noreferrer" className="btn btn-sm">
                        <span>GitHub</span>
                        <ExternalLink size={12} />
                      </a>
                    </div>
                  </div>

                  <ReleaseBody body={rel.body} />

                  {rel.assets.length > 0 && (
                    <div className="data-table-wrap" style={{ marginTop: '16px' }}>
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>{isAr ? 'الملف' : 'Asset'}</th>
                            <th>{isAr ? 'المنصة / النوع' : 'Platform / Type'}</th>
                            <th>{isAr ? 'الحجم' : 'Size'}</th>
                            <th>{isAr ? 'التنزيلات' : 'Downloads'}</th>
                            <th>{isAr ? 'رابط مباشر' : 'Download'}</th>
                          </tr>
                        </thead>
                        <tbody>
                          {rel.assets.map((asset) => (
                            <tr key={asset.name}>
                              <td><code className="inline-code">{asset.name}</code></td>
                              <td>{detectAssetPlatform(asset.name, isAr)}</td>
                              <td>{formatBytes(asset.size)}</td>
                              <td>{asset.downloadCount}</td>
                              <td>
                                <a href={asset.downloadUrl} className="btn btn-sm">
                                  <Download size={12} />
                                  <span>{isAr ? 'تنزيل' : 'Download'}</span>
                                </a>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}

          {verifySnippet && (
            <div style={{ marginTop: '28px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '10px' }}>
                <Terminal size={18} />
                <span>{isAr ? 'التحقق من سلامة الملف (SHA-256)' : 'Verify Download Integrity (SHA-256)'}</span>
              </h3>
              <ZeraCodeBlock
                code={verifySnippet}
                fileName="verify-checksum"
                language="bash"
                lineNumbers={false}
              />
            </div>
          )}

          <div style={{ marginTop: '24px', display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
            <Link to="/docs/intro/installation" className="btn">
              <span>{isAr ? 'دليل الإعداد والتشغيل' : 'Installation & Setup Guide'}</span>
            </Link>
            <Link to="/packages" className="btn">
              <span>{isAr ? 'استعراض حزم zpm' : 'Browse zpm Packages'}</span>
            </Link>
            <Link to="/playground" className="btn">
              <span>{isAr ? 'جرّب في المتصفح (WASM)' : 'Try in Browser Playground'}</span>
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
