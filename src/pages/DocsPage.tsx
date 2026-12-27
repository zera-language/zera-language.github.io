import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { Search, Menu, X, ChevronRight, ExternalLink } from 'lucide-react';
import {
  ALL_DOC_PAGES,
  DOC_CATEGORIES,
  findDocPage,
  getAdjacentPages,
} from '../docs/registry';
import {
  apiMeta,
  extractedBuiltins,
  extractedKeywords,
  extractedStdlib,
  githubSourceUrl,
} from '../lib/apiData';
import { useAppContext } from '../i18n/I18nContext';
import { ZeraCodeBlock } from '../components/ZeraCodeBlock';
import { ApiBlocks } from '../components/ApiBlocks';
import type { DocContentBlock } from '../docs/types';

function renderBlock(block: DocContentBlock, idx: number) {
  switch (block.type) {
    case 'p':
      return <p key={idx}>{block.text}</p>;
    case 'callout':
      return (
        <div key={idx} className="callout">
          {block.title && <strong style={{ display: 'block', marginBottom: '4px' }}>{block.title}</strong>}
          <span>{block.text}</span>
        </div>
      );
    case 'list':
      return block.ordered ? (
        <ol key={idx}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ol>
      ) : (
        <ul key={idx}>
          {block.items.map((item, i) => <li key={i}>{item}</li>)}
        </ul>
      );
    case 'table':
      return (
        <div key={idx} className="data-table-wrap">
          <table className="data-table">
            <thead>
              <tr>{block.headers.map((h, i) => <th key={i}>{h}</th>)}</tr>
            </thead>
            <tbody>
              {block.rows.map((row, r) => (
                <tr key={r}>{row.map((cell, c) => <td key={c}>{cell}</td>)}</tr>
              ))}
            </tbody>
          </table>
        </div>
      );
    case 'code':
      return (
        <ZeraCodeBlock
          key={idx}
          code={block.code}
          fileName={block.title}
          language={block.language || 'zera'}
          runnable={Boolean(block.runnable)}
          lineNumbers={block.code.includes('\n')}
        />
      );
    case 'api-component':
      return <ApiBlocks key={idx} component={block.component} />;
  }
}

export function DocsPage() {
  const { '*': splat } = useParams();
  const { t } = useAppContext();
  const [query, setQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const activeSlug = splat && splat.length > 0 ? splat : ALL_DOC_PAGES[0].slug;
  const page = findDocPage(activeSlug) || ALL_DOC_PAGES[0];
  const { prev, next } = getAdjacentPages(page.slug);

  const searchResults = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return null;
    const matches: { label: string; meta: string; to: string }[] = [];

    for (const p of ALL_DOC_PAGES) {
      if (p.title.toLowerCase().includes(q) || p.summary.toLowerCase().includes(q)) {
        matches.push({ label: p.title, meta: t.docs.categories[p.category], to: `/docs/${p.slug}` });
      }
    }
    for (const b of extractedBuiltins) {
      if (b.name.toLowerCase().includes(q)) {
        matches.push({ label: `${b.name}()`, meta: 'Global Builtin', to: `/docs/builtins/global-functions#builtin-${b.name}` });
      }
    }
    for (const kw of extractedKeywords) {
      if (kw.keyword.toLowerCase().includes(q)) {
        matches.push({ label: kw.keyword, meta: 'Keyword', to: `/docs/reference/keywords#kw-${kw.keyword}` });
      }
    }
    for (const mod of extractedStdlib) {
      if (mod.name.toLowerCase().includes(q)) {
        matches.push({ label: `stdlib/${mod.name}`, meta: 'Stdlib Module', to: `/stdlib/${mod.name}` });
      }
      for (const fn of mod.functions) {
        if (fn.name.toLowerCase().includes(q) || `${mod.name}.${fn.name}`.toLowerCase().includes(q)) {
          matches.push({ label: `${mod.name}.${fn.name}()`, meta: 'Stdlib Function', to: `/stdlib/${mod.name}#fn-${fn.name}` });
        }
      }
    }
    return matches.slice(0, 20);
  }, [query, t.docs.categories]);

  return (
    <div className="docs-shell">
      <aside className={`docs-sidebar ${sidebarOpen ? 'open' : ''}`} aria-label="Documentation sidebar">
        <div className="docs-search-box">
          <Search size={14} className="docs-search-icon" />
          <input
            type="search"
            className="docs-search-input"
            placeholder={t.search.placeholder}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label={t.search.placeholder}
          />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px', paddingInline: '4px' }}>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{t.docs.versionLabel}</span>
          <select aria-label={t.docs.versionLabel} defaultValue={apiMeta.version} className="btn btn-sm">
            <option value={apiMeta.version}>v{apiMeta.version} (current)</option>
          </select>
        </div>

        {searchResults ? (
          <div>
            {searchResults.length === 0 ? (
              <p style={{ fontSize: '13px', color: 'var(--text-muted)', padding: '6px 8px' }}>
                {t.search.noResults}
              </p>
            ) : (
              searchResults.map((hit, i) => (
                <Link
                  key={`${hit.to}-${i}`}
                  to={hit.to}
                  className="sidebar-link"
                  onClick={() => { setQuery(''); setSidebarOpen(false); }}
                >
                  <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{hit.label}</div>
                  <div style={{ fontSize: '11.5px', color: 'var(--text-muted)' }}>{hit.meta}</div>
                </Link>
              ))
            )}
          </div>
        ) : (
          <>
            {DOC_CATEGORIES.map((cat) => (
              <div key={cat.key} className="sidebar-group">
                <div className="sidebar-group-title">{t.docs.categories[cat.key]}</div>
                {cat.pages.map((p) => (
                  <Link
                    key={p.slug}
                    to={`/docs/${p.slug}`}
                    className={`sidebar-link ${p.slug === page.slug ? 'active' : ''}`}
                    onClick={() => setSidebarOpen(false)}
                  >
                    {p.title}
                  </Link>
                ))}
              </div>
            ))}
            <div className="sidebar-group">
              <div className="sidebar-group-title">{t.nav.stdlib}</div>
              {extractedStdlib.map((m) => (
                <Link
                  key={m.name}
                  to={`/stdlib/${m.name}`}
                  className="sidebar-link"
                  onClick={() => setSidebarOpen(false)}
                >
                  {m.name}
                </Link>
              ))}
            </div>
          </>
        )}
      </aside>

      <main className="docs-main">
        <div style={{ marginBottom: '12px' }} className="mobile-menu-btn">
          <button
            type="button"
            className="btn btn-sm"
            onClick={() => setSidebarOpen((s) => !s)}
          >
            {sidebarOpen ? <X size={14} /> : <Menu size={14} />}
            <span>{t.actions.docsMenu}</span>
          </button>
        </div>

        <article className="docs-article">
          <nav className="breadcrumb" aria-label="Breadcrumb">
            <Link to="/docs">{t.nav.docs}</Link>
            <ChevronRight size={13} />
            <span>{t.docs.categories[page.category]}</span>
            <ChevronRight size={13} />
            <span style={{ color: 'var(--text-primary)' }}>{page.title}</span>
          </nav>

          <h1>{page.title}</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '16px', marginBottom: '14px' }}>
            {page.summary}
          </p>

          {page.sources && page.sources.length > 0 && (
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '22px' }}>
              {page.sources.map((src) => (
                <a
                  key={`${src.file}:${src.line}`}
                  href={githubSourceUrl(src)}
                  target="_blank"
                  rel="noreferrer"
                  className="source-badge"
                >
                  <span>{t.docs.sourceTrace}: {src.file}#L{src.line}</span>
                  <ExternalLink size={11} />
                </a>
              ))}
            </div>
          )}

          {page.sections.map((sec) => (
            <section key={sec.id} id={sec.id}>
              <h2>{sec.title}</h2>
              {sec.blocks.map((block, i) => renderBlock(block, i))}
            </section>
          ))}

          <nav className="docs-pager" aria-label="Documentation pagination">
            {prev ? (
              <Link to={`/docs/${prev.slug}`} className="pager-link">
                <span className="pager-label">← {t.actions.previous}</span>
                <span className="pager-title">{prev.title}</span>
              </Link>
            ) : <div />}
            {next ? (
              <Link to={`/docs/${next.slug}`} className="pager-link" style={{ textAlign: 'end' }}>
                <span className="pager-label">{t.actions.next} →</span>
                <span className="pager-title">{next.title}</span>
              </Link>
            ) : <div />}
          </nav>
        </article>
      </main>

      <aside className="docs-toc" aria-label={t.docs.onThisPage}>
        <div className="docs-toc-title">{t.docs.onThisPage}</div>
        {page.sections.map((sec) => (
          <a key={sec.id} href={`#${sec.id}`} className="docs-toc-link">
            {sec.title}
          </a>
        ))}
      </aside>
    </div>
  );
}
