import { Package, Clock, FileCode2 } from 'lucide-react';
import { useAppContext } from '../i18n/I18nContext';

/** Future registry API contract ready to bind once zera-pkg launches. */
export interface PackageRegistryMetadata {
  name: string;
  description: string;
  author: string;
  latestVersion: string;
  versionHistory: string[];
  license: string;
  dependencies: Record<string, string>;
  repository: string;
  documentationUrl: string;
  publishedAt: string;
  downloads?: number;
}

export interface PackageDetailsSpec extends PackageRegistryMetadata {
  overview: string;
  installCommand: string;
  usageExample: string;
  changelog: Array<{ version: string; date: string; notes: string }>;
}

export function PackagesPage() {
  const { t } = useAppContext();

  const schemaFields: Array<{ field: string; type: string; role: string }> = [
    { field: 'name', type: 'string', role: 'Unique package identifier imported via `import <name>`' },
    { field: 'description', type: 'string', role: 'Short summary of package functionality' },
    { field: 'author', type: 'string', role: 'Maintainer or organization name' },
    { field: 'latestVersion', type: 'string', role: 'Latest semantic version tag' },
    { field: 'versionHistory', type: 'string[]', role: 'Published releases available in the version selector' },
    { field: 'license', type: 'string', role: 'SPDX license identifier' },
    { field: 'dependencies', type: 'Record<string, string>', role: 'Required Zera packages and version constraints' },
    { field: 'repository', type: 'string', role: 'Source repository URL' },
    { field: 'documentationUrl', type: 'string', role: 'API & manual documentation link' },
    { field: 'publishedAt', type: 'string', role: 'ISO 8601 release timestamp' },
    { field: 'downloads', type: 'number | undefined', role: 'Download telemetry when registry metrics are enabled' },
    { field: 'overview / installCommand / usageExample / changelog', type: 'Detail fields', role: 'Rendered on individual package detail tabs' },
  ];

  return (
    <div className="container" style={{ paddingBlock: '44px 64px', maxWidth: '960px' }}>
      <div className="callout" style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '24px' }}>
        <Clock size={18} color="var(--accent)" />
        <strong>{t.packages.badge}</strong>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '10px' }}>
        <Package size={28} color="var(--accent)" />
        <h1 style={{ margin: 0, fontSize: '1.9rem' }}>{t.packages.headline}</h1>
      </div>
      <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '24px' }}>
        {t.packages.subtitle}
      </p>

      <div className="card" style={{ marginBottom: '24px' }}>
        <h3><FileCode2 size={16} color="var(--accent)" /> Current Local Package Loading</h3>
        <p style={{ marginBottom: '10px' }}>{t.packages.noFakeNote}</p>
        <a href="https://github.com/zera-language/packages" target="_blank" rel="noreferrer">
          Official Packages Repository (github.com/zera-language/packages) →
        </a>
      </div>

      <h2 style={{ fontSize: '1.3rem', marginBottom: '12px' }}>{t.packages.plannedInterfaces}</h2>
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Field</th>
              <th>Type</th>
              <th>Purpose in Registry &amp; Package Details</th>
            </tr>
          </thead>
          <tbody>
            {schemaFields.map((row) => (
              <tr key={row.field}>
                <td><code className="inline-code">{row.field}</code></td>
                <td><code className="inline-code">{row.type}</code></td>
                <td>{row.role}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
