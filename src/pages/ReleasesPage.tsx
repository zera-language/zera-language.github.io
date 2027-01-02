import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  CheckCircle2,
  Download,
  ExternalLink,
  FileArchive,
  FolderGit2,
  Laptop,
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

type PlatformKey = 'windows' | 'linux' | 'macos';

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

function classifyAsset(name: string): PlatformKey | 'other' {
  const lower = name.toLowerCase();
  if (lower.includes('linux')) return 'linux';
  if (lower.includes('macos') || lower.includes('darwin')) return 'macos';
  if (lower.includes('win') || lower.includes('.exe') || lower.includes('.zip') || lower.includes('portable')) {
    return 'windows';
  }
  return 'other';
}

function detectAssetLabel(name: string, isAr: boolean): string {
  const lower = name.toLowerCase();
  if (lower.endsWith('.sha256')) return isAr ? 'بصمة التحقق SHA-256' : 'SHA-256 Checksum';
  if (lower.includes('linux')) {
    return lower.includes('arm64') || lower.includes('aarch64') ? 'Linux (arm64)' : 'Linux (x64)';
  }
  if (lower.includes('macos') || lower.includes('darwin')) {
    return lower.includes('arm64') ? 'macOS (Apple Silicon)' : 'macOS (Intel x64)';
  }
  if (lower.endsWith('.exe')) {
    return lower.includes('x86') ? 'Windows x86 (Setup)' : 'Windows x64 (Setup)';
  }
  if (lower.endsWith('.zip')) {
    return lower.includes('x86') ? 'Windows x86 (Portable)' : 'Windows x64 (Portable)';
  }
  return isAr ? 'ملف إصدار' : 'Release Asset';
}

function detectClientPlatform(): PlatformKey {
  if (typeof navigator === 'undefined') return 'windows';
  const ua = `${navigator.userAgent || ''} ${navigator.platform || ''}`.toLowerCase();
  if (ua.includes('mac')) return 'macos';
  if (ua.includes('linux') || ua.includes('x11')) return 'linux';
  return 'windows';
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
  const [selectedTag, setSelectedTag] = useState<string>(
    () => (extractedReleases[0] as ReleaseEntry | undefined)?.tagName || ''
  );
  const [clientOs, setClientOs] = useState<PlatformKey>('windows');
  const [installTab, setInstallTab] = useState<PlatformKey>('windows');
  const [syncState, setSyncState] = useState<'snapshot' | 'syncing' | 'live' | 'offline'>('snapshot');

  useEffect(() => {
    const detected = detectClientPlatform();
    setClientOs(detected);
    setInstallTab(detected);
  }, []);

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
      setSelectedTag((prev) =>
        mapped.some((r) => r.tagName === prev)
          ? prev
          : (mapped.find((r) => !r.prerelease) || mapped[0])?.tagName || ''
      );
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

  const selectedRelease = useMemo(
    () => releases.find((r) => r.tagName === selectedTag) || latest,
    [releases, selectedTag, latest]
  );

  const platformGroups = useMemo(() => {
    const assets = selectedRelease?.assets || [];
    const byPlatform: Record<PlatformKey, { packages: ReleaseAsset[]; checksums: ReleaseAsset[] }> = {
      windows: { packages: [], checksums: [] },
      linux: { packages: [], checksums: [] },
      macos: { packages: [], checksums: [] },
    };
    for (const asset of assets) {
      const p = classifyAsset(asset.name);
      if (p === 'other') continue;
      if (asset.name.toLowerCase().endsWith('.sha256')) {
        byPlatform[p].checksums.push(asset);
      } else {
        byPlatform[p].packages.push(asset);
      }
    }
    return byPlatform;
  }, [selectedRelease]);

  const recommendedAsset = useMemo(() => {
    const list = platformGroups[clientOs].packages;
    if (list.length > 0) return list[0];
    return (selectedRelease?.assets || []).find((a) => !a.name.toLowerCase().endsWith('.sha256')) || null;
  }, [platformGroups, clientOs, selectedRelease]);

  const verClean = (selectedRelease?.tagName || 'v1.0.0').replace(/^v/, '');
  const oneLineCommands: Record<'windows' | 'posix', { fileName: string; code: string }> = {
    windows: {
      fileName: 'powershell (one-line)',
      code: 'irm https://zera-language.github.io/install.ps1 | iex',
    },
    posix: {
      fileName: 'bash / zsh (one-line)',
      code: 'curl -fsSL https://zera-language.github.io/install.sh | sh',
    },
  };
  const installCommands: Record<PlatformKey, { fileName: string; code: string }> = {
    windows: {
      fileName: 'powershell',
      code: [
        `# 1. Verify SHA-256 checksum`,
        `Get-FileHash .\\Zera-${verClean}-x64-Portable.zip -Algorithm SHA256`,
        ``,
        `# 2. Extract and run directly`,
        `Expand-Archive .\\Zera-${verClean}-x64-Portable.zip -DestinationPath $env:LOCALAPPDATA\\Programs\\Zera`,
        `& "$env:LOCALAPPDATA\\Programs\\Zera\\Zera-${verClean}-x64\\bin\\zera.exe" --version`,
      ].join('\n'),
    },
    linux: {
      fileName: 'bash',
      code: [
        `# Extract, verify, and install to ~/.local/share/zera/${verClean}`,
        `sha256sum -c Zera-${verClean}-linux-x64.tar.gz.sha256`,
        `tar -xzf Zera-${verClean}-linux-x64.tar.gz`,
        `cd Zera-${verClean}-linux-x64 && ./install.sh`,
        `zera --version`,
      ].join('\n'),
    },
    macos: {
      fileName: 'zsh',
      code: [
        `# Extract, verify, and install to ~/.local/share/zera/${verClean}`,
        `shasum -a 256 -c Zera-${verClean}-macos-arm64.tar.gz.sha256`,
        `tar -xzf Zera-${verClean}-macos-arm64.tar.gz`,
        `cd Zera-${verClean}-macos-arm64 && ./install.sh`,
        `zera --version`,
      ].join('\n'),
    },
  };

  const platformMeta: Array<{
    key: PlatformKey;
    title: string;
    subtitle: string;
    formats: string;
  }> = [
    {
      key: 'windows',
      title: 'Windows',
      subtitle: isAr ? 'Windows 10 / 11 (x64 & x86)' : 'Windows 10 / 11 (x64 & x86)',
      formats: isAr ? 'ملف محمول (.zip) ومثبّت (.exe)' : 'Portable (.zip) & Installer (.exe)',
    },
    {
      key: 'linux',
      title: 'Linux',
      subtitle: isAr ? 'x64 وARM64 مع install.sh' : 'x64 & arm64 with install.sh',
      formats: isAr ? 'أرشيف .tar.gz جاهز للتشغيل' : 'Portable .tar.gz archive',
    },
    {
      key: 'macos',
      title: 'macOS',
      subtitle: isAr ? 'Apple Silicon (arm64) وIntel (x64)' : 'Apple Silicon (arm64) & Intel (x64)',
      formats: isAr ? 'أرشيف .tar.gz مع @rpath' : 'Portable .tar.gz bundle',
    },
  ];

  return (
    <div>
      {/* Download Hero */}
      <section className="hero">
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div className="hero-eyebrow">
            <Download size={18} />
            <span>{isAr ? 'مركز تحميل لغة ZERA' : 'DOWNLOAD ZERA'}</span>
          </div>
          <h1>
            {isAr
              ? 'تحميل لغة Zera وإصداراتها الرسمية'
              : 'Download Zera.'}
          </h1>
          <p className="hero-lead" style={{ maxWidth: '66ch' }}>
            {isAr
              ? 'اختر الإصدار المناسب لنظام تشغيلك (Windows أو Linux أو macOS). تشمل كل حزمة مترجم ووقت تشغيل zera، ومدير الحزم zpm، والمكتبة القياسية الكاملة، وترويسة zera.h مع المكتبات الديناميكية.'
              : 'Choose any available Zera release for Windows, Linux, or macOS. Every distribution includes the zera CLI, zpm package manager, 12-module standard library, plus include/zera.h and runtime shared/import libraries.'}
          </p>

            <div className="hero-cta" style={{ marginBottom: '12px' }}>
            {recommendedAsset ? (
              <a href={recommendedAsset.downloadUrl} className="btn btn-primary">
                <Download size={15} />
                <span>
                  {isAr
                    ? `تحميل ${selectedRelease?.tagName} (${recommendedAsset.name})`
                    : `Download ${selectedRelease?.tagName} (${recommendedAsset.name})`}
                </span>
              </a>
            ) : (
              <Link to="/playground" className="btn btn-primary">
                <Terminal size={15} />
                <span>{isAr ? 'جرّب في المتصفح حتى الإطلاق (سبتمبر 2027)' : 'Try in Playground (Releasing Sep 2027)'}</span>
              </Link>
            )}
            <a href={`${releasesRepoUrl}/releases`} target="_blank" rel="noreferrer" className="btn">
              <FolderGit2 size={15} />
              <span>GitHub Releases</span>
              <ExternalLink size={14} />
            </a>
            <button type="button" className="btn" onClick={fetchLiveReleases} disabled={syncState === 'syncing'}>
              <RefreshCw size={14} />
              <span>{isAr ? 'تحديث القائمة' : 'Refresh Releases'}</span>
            </button>
          </div>

          {releases.length === 0 && (
            <div
              style={{
                marginTop: '14px',
                marginBottom: '12px',
                padding: '14px 18px',
                borderRadius: '10px',
                border: '1px solid var(--accent)',
                background: 'var(--accent-subtle)',
                color: 'var(--text-primary)',
                fontSize: '14.5px',
                lineHeight: 1.65,
              }}
            >
              <strong>
                {isAr
                  ? 'موعد الإطلاق الرسمي للنسخة الأولى (v1.0.0): شهر سبتمبر 2027'
                  : 'First Official Release (v1.0.0): Scheduled for September 2027'}
              </strong>
              <p style={{ margin: '4px 0 0', color: 'var(--text-secondary)', fontSize: '13.5px' }}>
                {isAr
                  ? 'يجري حالياً استكمال وتجهيز النواة والمثبتات لـ Windows وLinux وmacOS لضمان أفضل استقرار قبل الإطلاق الرسمي في سبتمبر 2027. يمكنك تجربة اللغة الآن مباشرة عبر Playground.'
                  : 'Core stability and installers for Windows, Linux, and macOS are currently being finalized ahead of the September 2027 launch. You can try Zera today in the browser Playground.'}
              </p>
            </div>
          )}

          <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-muted)' }}>
            {syncState === 'live' && (isAr ? 'متزامن مباشرة مع مستودع الإصدارات zera-language/zera.' : 'Synced live with github.com/zera-language/zera.')}
            {syncState === 'syncing' && (isAr ? 'جارٍ جلب أحدث الإصدارات من GitHub...' : 'Fetching latest available releases from GitHub...')}
            {(syncState === 'snapshot' || syncState === 'offline') && (
              isAr
                ? `يعرض الإصدارات المسجّلة (${formatDate(releasesGeneratedAt, locale)}).`
                : `Showing synced release catalog (${formatDate(releasesGeneratedAt, locale)}).`
            )}
          </p>
        </div>
      </section>

      {/* Version Selector + Platform Cards */}
      <section className="section">
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div className="section-header" style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: '16px' }}>
            <div>
              <h2>{isAr ? 'الإصدارات المتاحة للتنزيل' : 'Available Versions'}</h2>
              <p>
                {isAr
                  ? 'بدّل بين الإصدارات المتوفرة لعرض ملفات التنزيل الخاصة بكل نظام.'
                  : 'Select a published version to download packages for your platform.'}
              </p>
            </div>

            {releases.length > 0 && (
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {releases.map((rel) => {
                  const active = selectedRelease?.tagName === rel.tagName;
                  return (
                    <button
                      key={rel.tagName}
                      type="button"
                      className={active ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                      onClick={() => setSelectedTag(rel.tagName)}
                    >
                      <span>{rel.tagName}</span>
                      {rel.tagName === latest?.tagName && (
                        <span>{isAr ? ' (الأحدث)' : ' (Latest)'}</span>
                      )}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="home-feature-grid" style={{ marginTop: '18px' }}>
            {platformMeta.map((plat) => {
              const group = platformGroups[plat.key];
              const isCurrentOs = clientOs === plat.key;
              return (
                <article
                  key={plat.key}
                  className="home-feature-card"
                  style={{
                    borderColor: isCurrentOs ? 'var(--accent)' : undefined,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '14px',
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                      <div className="home-feature-icon"><Laptop size={19} /></div>
                      {isCurrentOs && (
                        <span
                          style={{
                            fontSize: '11.5px',
                            padding: '2px 8px',
                            borderRadius: '999px',
                            background: 'var(--accent-subtle)',
                            color: 'var(--accent)',
                            fontWeight: 600,
                          }}
                        >
                          {isAr ? 'جهازك الحالي' : 'Your OS'}
                        </span>
                      )}
                    </div>
                    <h3>{plat.title}</h3>
                    <p>{plat.subtitle}</p>
                    <p style={{ marginTop: '4px', fontSize: '12.5px', color: 'var(--text-muted)' }}>{plat.formats}</p>
                  </div>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {group.packages.length > 0 ? (
                      group.packages.map((asset) => {
                        const sha = group.checksums.find((c) => c.name === `${asset.name}.sha256`);
                        return (
                          <div key={asset.name} style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                            <a
                              href={asset.downloadUrl}
                              className={isCurrentOs ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                              style={{ justifyContent: 'space-between', width: '100%' }}
                            >
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                                <Download size={13} />
                                <span>{detectAssetLabel(asset.name, isAr)}</span>
                              </span>
                              <span style={{ opacity: 0.85, fontSize: '11.5px' }}>{formatBytes(asset.size)}</span>
                            </a>
                            {sha && (
                              <a
                                href={sha.downloadUrl}
                                style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: 0 }}
                              >
                                SHA-256 ({sha.name})
                              </a>
                            )}
                          </div>
                        );
                      })
                    ) : (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: 'var(--bg-surface)',
                          border: '1px dashed var(--border-strong)',
                          fontSize: '13px',
                          color: 'var(--text-muted)',
                        }}
                      >
                        {releases.length === 0
                          ? (isAr
                              ? `ستتوفر النسخة الأولى لـ ${plat.title} في سبتمبر 2027.`
                              : `First ${plat.title} release arriving in September 2027.`)
                          : (isAr
                              ? `حزمة ${plat.title} لم تُرفع بعد ضمن إصدار ${selectedRelease?.tagName || 'v1.0.0'}.`
                              : `${plat.title} archive not yet attached to ${selectedRelease?.tagName || 'v1.0.0'}.`)}
                      </div>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

          {/* Quick One-Line Installer + Manual Install Steps */}
          <div style={{ marginTop: '28px' }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '12px', marginBottom: '12px' }}>
              <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                <Terminal size={18} />
                <span>{isAr ? 'التثبيت السريع بسطر واحد (والتحقق SHA-256)' : 'Quick One-Line Install (Auto SHA-256 Verify)'}</span>
              </h3>
              <div style={{ display: 'flex', gap: '8px' }}>
                {(['windows', 'linux', 'macos'] as PlatformKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    className={installTab === key ? 'btn btn-primary btn-sm' : 'btn btn-sm'}
                    onClick={() => setInstallTab(key)}
                  >
                    {key === 'windows' ? 'Windows' : key === 'linux' ? 'Linux' : 'macOS'}
                  </button>
                ))}
              </div>
            </div>
            <ZeraCodeBlock
              code={installTab === 'windows' ? oneLineCommands.windows.code : oneLineCommands.posix.code}
              fileName={installTab === 'windows' ? oneLineCommands.windows.fileName : oneLineCommands.posix.fileName}
              language="bash"
              lineNumbers={false}
            />
            <div style={{ marginTop: '12px' }}>
              <ZeraCodeBlock
                code={installCommands[installTab].code}
                fileName={installCommands[installTab].fileName}
                language="bash"
                lineNumbers={false}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Licensing notice */}
      <section className="section" style={{ paddingTop: 0 }}>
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
                ? 'نواة لغة Zera مغلقة المصدر حالياً وتُوزّع كثنائيات جاهزة (وسيتم فتح مصدرها مستقبلاً عند اكتمال استقرارها). تشمل الحزم المثبتة ترويسة include/zera.h والمكتبات الديناميكية لتشغيل الحزم الأصلية والتضمين بدون الحاجة لسورس النواة. وتبقى الحزم وإضافات المحررات مفتوحة المصدر.'
                : 'Zera Core binaries are currently proprietary software while the language stabilizes (full open-source release is planned once stable). Official packages bundle include/zera.h and shared/import libraries (zera.dll, libzera.dll.a, libzera.so, libzera.dylib) so C embedding and zpm native addons work without core source. Packages and editor extensions are open source.'}
            </p>
          </div>
        </div>
      </section>

      {/* All Releases History */}
      <section className="section" style={{ paddingTop: 0 }}>
        <div className="container" style={{ maxWidth: '1040px' }}>
          <div className="section-header">
            <h2>{isAr ? `جميع الإصدارات (${releases.length})` : `All Releases (${releases.length})`}</h2>
            <p>
              {isAr
                ? 'السجل الكامل لإصدارات اللغة وملفاتها المنشورة على GitHub Releases.'
                : 'Complete release history and binary assets published on GitHub Releases.'}
            </p>
          </div>

          {releases.length === 0 ? (
            <div style={{ padding: '24px', borderRadius: '12px', border: '1px solid var(--border-subtle)', background: 'var(--bg-surface)' }}>
              <p style={{ margin: 0, color: 'var(--text-secondary)' }}>
                {isAr
                  ? 'ستتوفر النسخة الرسمية الأولى في شهر سبتمبر 2027. يمكنك متابعة المستودع على GitHub أو تجربة اللغة حالياً عبر Playground.'
                  : 'The first official release will be published in September 2027. Follow updates on GitHub Releases or experiment in the WebAssembly Playground.'}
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
                    border: rel.tagName === selectedRelease?.tagName ? '1px solid var(--accent)' : '1px solid var(--border-subtle)',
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
                              <td>{detectAssetLabel(asset.name, isAr)}</td>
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
