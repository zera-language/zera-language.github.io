import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, ExternalLink, Boxes } from 'lucide-react';
import { docStdlib, extractedStdlib, githubSourceUrl } from '../lib/apiData';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';

function formatParams(params: Array<{ name: string; type?: string; isRest?: boolean; rest?: boolean; defaultValue?: string | null; default?: string }>) {
  return params
    .map((p) => {
      const rest = p.isRest || p.rest ? '...' : '';
      const def = p.defaultValue ?? p.default;
      return def !== undefined && def !== null ? `${rest}${p.name} = ${def}` : `${rest}${p.name}`;
    })
    .join(', ');
}

export function StdlibPage() {
  const { modName } = useParams();
  const { t } = useAppContext();
  const [filter, setFilter] = useState('');

  const activeMod =
    extractedStdlib.find((m) => m.name === modName) || extractedStdlib[0];
  const docMod = docStdlib[activeMod.name] || {};

  const filteredModules = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return extractedStdlib;
    return extractedStdlib.filter(
      (m) =>
        m.name.toLowerCase().includes(q) ||
        m.functions.some((f) => f.name.toLowerCase().includes(q)) ||
        m.classes.some((c) => c.name.toLowerCase().includes(q)) ||
        m.constants.some((c) => c.name.toLowerCase().includes(q))
    );
  }, [filter]);

  const q = filter.trim().toLowerCase();
  const visibleFunctions = q
    ? activeMod.functions.filter((f) => f.name.toLowerCase().includes(q))
    : activeMod.functions;

  return (
    <div className="docs-shell">
      <aside className="docs-sidebar" style={{ display: 'block', position: 'static', height: 'auto' }}>
        <div className="docs-search-box">
          <Search size={14} className="docs-search-icon" />
          <input
            type="search"
            className="docs-search-input"
            placeholder="Filter modules or symbols..."
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label="Filter standard library"
          />
        </div>

        <div className="sidebar-group">
          <div className="sidebar-group-title">
            {t.nav.stdlib} ({extractedStdlib.length})
          </div>
          {filteredModules.map((m) => (
            <Link
              key={m.name}
              to={`/stdlib/${m.name}`}
              className={`sidebar-link ${m.name === activeMod.name ? 'active' : ''}`}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span><code style={{ fontSize: '13px' }}>{m.name}</code></span>
                <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
                  {m.functions.length + m.classes.length + m.constants.length}
                </span>
              </div>
            </Link>
          ))}
        </div>
      </aside>

      <main className="docs-main">
        <article className="docs-article">
          <div className="breadcrumb">
            <Link to="/stdlib">{t.nav.stdlib}</Link>
            <span>/</span>
            <span style={{ color: 'var(--text-primary)' }}>{activeMod.name}</span>
          </div>

          <h1 style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <Boxes size={24} color="var(--accent)" />
            <span>import {activeMod.name}</span>
          </h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px' }}>
            {docMod.summary || activeMod.headerDesc}
          </p>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
            <a
              href={githubSourceUrl({ file: activeMod.initFile, line: 1 })}
              target="_blank"
              rel="noreferrer"
              className="source-badge"
            >
              <span>Zera wrapper: {activeMod.initFile}</span>
              <ExternalLink size={11} />
            </a>
            {activeMod.cFile && (
              <a
                href={githubSourceUrl({ file: activeMod.cFile, line: 1 })}
                target="_blank"
                rel="noreferrer"
                className="source-badge"
              >
                <span>C primitives: {activeMod.cFile}</span>
                <ExternalLink size={11} />
              </a>
            )}
          </div>

          {docMod.example?.code && (
            <ZeraCodeBlock
              code={docMod.example.code}
              fileName={`${activeMod.name}_overview.zera`}
              runnable={docMod.example.verify !== 'skip-interactive' && docMod.example.verify !== 'native'}
            />
          )}

          {activeMod.constants.length > 0 && (
            <section id="constants">
              <h2>Constants ({activeMod.constants.length})</h2>
              {activeMod.constants.map((c) => {
                const cDoc = docMod.constants?.[c.name];
                return (
                  <div key={c.name} id={`const-${c.name}`} className="api-entry">
                    <div className="api-entry-head">
                      <span className="api-sig">{activeMod.name}.{c.name} : {cDoc?.type || 'Value'}</span>
                      <a href={githubSourceUrl(c.source)} target="_blank" rel="noreferrer" className="source-badge">
                        <span>{c.source.file}:{c.source.line}</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                    <p style={{ margin: '0 0 8px' }}>{cDoc?.description || c.valuePreview}</p>
                    {cDoc?.example?.code && (
                      <ZeraCodeBlock code={cDoc.example.code} fileName={`${c.name}.zera`} runnable />
                    )}
                  </div>
                );
              })}
            </section>
          )}

          {activeMod.classes.length > 0 && (
            <section id="classes">
              <h2>Classes ({activeMod.classes.length})</h2>
              {activeMod.classes.map((cls) => {
                const clsDoc = docMod.classes?.[cls.name];
                return (
                  <div key={cls.name} id={`class-${cls.name}`} className="api-entry">
                    <div className="api-entry-head">
                      <span className="api-sig">
                        class {activeMod.name}.{cls.name}{cls.superclass ? ` of ${cls.superclass}` : ''}
                      </span>
                      <a href={githubSourceUrl(cls.source)} target="_blank" rel="noreferrer" className="source-badge">
                        <span>{cls.source.file}:{cls.source.line}</span>
                        <ExternalLink size={11} />
                      </a>
                    </div>
                    <p style={{ margin: '0 0 10px' }}>{clsDoc?.description}</p>
                    {cls.methods.length > 0 && (
                      <div className="data-table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>Method</th>
                              <th>Returns</th>
                              <th>Description</th>
                              <th>Source</th>
                            </tr>
                          </thead>
                          <tbody>
                            {cls.methods.map((m) => {
                              const mDoc = clsDoc?.methods?.[m.name];
                              const sigParams = formatParams(mDoc?.params || m.params);
                              return (
                                <tr key={m.name}>
                                  <td><code className="inline-code">{m.name}({sigParams})</code></td>
                                  <td><code className="inline-code">{mDoc?.returnType || 'Any'}</code></td>
                                  <td>{mDoc?.description || '—'}</td>
                                  <td>
                                    <a href={githubSourceUrl(m.source)} target="_blank" rel="noreferrer" className="source-badge">
                                      <span>L{m.source.line}</span>
                                    </a>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    )}
                    {clsDoc?.example?.code && (
                      <ZeraCodeBlock code={clsDoc.example.code} fileName={`${cls.name}.zera`} runnable />
                    )}
                  </div>
                );
              })}
            </section>
          )}

          <section id="functions">
            <h2>Functions ({visibleFunctions.length})</h2>
            {visibleFunctions.map((fn) => {
              const fnDoc = docMod.functions?.[fn.name];
              const paramsForSig = fnDoc?.params || fn.params || [];
              const sig = `${activeMod.name}.${fn.name}(${formatParams(paramsForSig)})`;
              const isRunnable =
                fnDoc?.example?.code &&
                fnDoc?.example?.verify !== 'skip-interactive' &&
                fnDoc?.example?.verify !== 'native';

              return (
                <div key={fn.name} id={`fn-${fn.name}`} className="api-entry">
                  <div className="api-entry-head">
                    <span className="api-sig">{sig} → {fnDoc?.returnType || 'Any'}</span>
                    <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                      <a href={githubSourceUrl(fn.source)} target="_blank" rel="noreferrer" className="source-badge">
                        <span>{fn.source.file}:{fn.source.line}</span>
                        <ExternalLink size={11} />
                      </a>
                      {fn.cSource && (
                        <a href={githubSourceUrl(fn.cSource)} target="_blank" rel="noreferrer" className="source-badge">
                          <span>C: L{fn.cSource.line}</span>
                          <ExternalLink size={11} />
                        </a>
                      )}
                    </div>
                  </div>
                  <p style={{ margin: '0 0 8px' }}>{fnDoc?.description}</p>
                  {fnDoc?.example?.code && (
                    <ZeraCodeBlock
                      code={fnDoc.example.code}
                      fileName={`${activeMod.name}_${fn.name}.zera`}
                      runnable={Boolean(isRunnable)}
                    />
                  )}
                </div>
              );
            })}
          </section>
        </article>
      </main>

      <aside className="docs-toc" aria-label="Module outline">
        <div className="docs-toc-title">{activeMod.name}</div>
        {activeMod.constants.length > 0 && <a href="#constants" className="docs-toc-link">Constants</a>}
        {activeMod.classes.length > 0 && <a href="#classes" className="docs-toc-link">Classes</a>}
        <a href="#functions" className="docs-toc-link">Functions</a>
      </aside>
    </div>
  );
}
