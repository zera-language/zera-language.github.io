import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Boxes } from 'lucide-react';
import { docStdlib, extractedStdlib } from '../lib/apiData';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';
import { stdlibAr, stdlibUiAr } from '../i18n/stdlibAr';
import { getArabicApiDescription } from '../i18n/stdlibApiAr';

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
  const { t, locale } = useAppContext();
  const isAr = locale === 'ar';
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
        m.constants.some((c) => c.name.toLowerCase().includes(q)) ||
        (stdlibAr[m.name]?.summary || '').toLowerCase().includes(q) ||
        (stdlibAr[m.name]?.purpose || '').toLowerCase().includes(q)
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
            placeholder={isAr ? stdlibUiAr.filter : 'Filter modules or symbols...'}
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            aria-label={isAr ? stdlibUiAr.ariaFilter : 'Filter standard library'}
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
            {isAr ? stdlibAr[activeMod.name]?.summary : (docMod.summary || activeMod.headerDesc)}
          </p>
          {isAr && stdlibAr[activeMod.name] && (
            <div className="callout">
              <strong style={{ display: 'block', marginBottom: '4px' }}>عن الوحدة</strong>
              <span>{stdlibAr[activeMod.name].purpose}</span>
              <small style={{ display: 'block', marginTop: '8px', color: 'var(--text-muted)' }}>{stdlibUiAr.exampleNote}</small>
            </div>
          )}

          {docMod.example?.code && (
            <ZeraCodeBlock
              code={docMod.example.code}
              fileName={`${activeMod.name}_overview.zera`}
              runnable={docMod.example.verify !== 'skip-interactive' && docMod.example.verify !== 'native'}
            />
          )}

          {activeMod.constants.length > 0 && (
            <section id="constants">
              <h2>{isAr ? stdlibUiAr.constants : 'Constants'} ({activeMod.constants.length})</h2>
              {activeMod.constants.map((c) => {
                const cDoc = docMod.constants?.[c.name];
                return (
                  <div key={c.name} id={`const-${c.name}`} className="api-entry">
                    <div className="api-entry-head">
                      <span className="api-sig">{activeMod.name}.{c.name} : {cDoc?.type || 'Value'}</span>
                    </div>
                    <p style={{ margin: '0 0 8px' }}>{isAr ? getArabicApiDescription(activeMod.name, c.name, cDoc?.description || c.valuePreview) : (cDoc?.description || c.valuePreview)}</p>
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
              <h2>{isAr ? stdlibUiAr.classes : 'Classes'} ({activeMod.classes.length})</h2>
              {activeMod.classes.map((cls) => {
                const clsDoc = docMod.classes?.[cls.name];
                return (
                  <div key={cls.name} id={`class-${cls.name}`} className="api-entry">
                    <div className="api-entry-head">
                      <span className="api-sig">
                        class {activeMod.name}.{cls.name}{cls.superclass ? ` of ${cls.superclass}` : ''}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 10px' }}>{isAr ? getArabicApiDescription(activeMod.name, cls.name, clsDoc?.description) : clsDoc?.description}</p>
                    {cls.methods.length > 0 && (
                      <div className="data-table-wrap">
                        <table className="data-table">
                          <thead>
                            <tr>
                              <th>{isAr ? stdlibUiAr.method : 'Method'}</th>
                              <th>{isAr ? stdlibUiAr.returns : 'Returns'}</th>
                              <th>{isAr ? stdlibUiAr.description : 'Description'}</th>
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
                                  <td>{isAr ? getArabicApiDescription(activeMod.name, m.name, mDoc?.description) : (mDoc?.description || '—')}</td>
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
            <h2>{isAr ? stdlibUiAr.functions : 'Functions'} ({visibleFunctions.length})</h2>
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
                  </div>
                  <p style={{ margin: '0 0 8px' }}>{isAr ? getArabicApiDescription(activeMod.name, fn.name, fnDoc?.description) : fnDoc?.description}</p>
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

      <aside className="docs-toc" aria-label={isAr ? stdlibUiAr.outline : 'Module outline'}>
        <div className="docs-toc-title">{activeMod.name}</div>
        {activeMod.constants.length > 0 && <a href="#constants" className="docs-toc-link">{isAr ? stdlibUiAr.constants : 'Constants'}</a>}
        {activeMod.classes.length > 0 && <a href="#classes" className="docs-toc-link">{isAr ? stdlibUiAr.classes : 'Classes'}</a>}
        <a href="#functions" className="docs-toc-link">{isAr ? stdlibUiAr.functions : 'Functions'}</a>
      </aside>
    </div>
  );
}
