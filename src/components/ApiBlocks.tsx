import { ExternalLink } from 'lucide-react';
import {
  apiMeta,
  docBuiltins,
  docExceptions,
  docKeywords,
  docMethods,
  extractedBuiltins,
  extractedExceptions,
  extractedInternals,
  extractedKeywords,
  extractedMethods,
  githubSourceUrl,
  type SourceRef,
} from '../lib/apiData';
import { ZeraCodeBlock } from './ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';

function SourceLink({ source, label }: { source: SourceRef; label?: string }) {
  return (
    <a
      href={githubSourceUrl(source)}
      target="_blank"
      rel="noreferrer"
      className="source-badge"
    >
      <span>{label || `${source.file}:${source.line}`}</span>
      <ExternalLink size={11} />
    </a>
  );
}

export function ApiBlocks({ component }: { component: string }) {
  const { t } = useAppContext();

  if (component === 'keywords') {
    return (
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Keyword</th>
              <th>Token</th>
              <th>Category</th>
              <th>Syntax</th>
              <th>Description</th>
              <th>{t.docs.sourceTrace}</th>
            </tr>
          </thead>
          <tbody>
            {extractedKeywords.map((kw) => {
              const doc = docKeywords[kw.keyword];
              return (
                <tr key={kw.keyword} id={`kw-${kw.keyword}`}>
                  <td><code className="inline-code">{kw.keyword}</code></td>
                  <td><code className="inline-code">{kw.token}</code></td>
                  <td>{doc?.category || '—'}</td>
                  <td><code className="inline-code">{doc?.syntax || kw.keyword}</code></td>
                  <td>{doc?.description || 'Incomplete documentation.'}</td>
                  <td><SourceLink source={kw.source} /></td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (component === 'precedence') {
    return (
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>Level</th>
              <th>Identifier (zera_parser.c)</th>
              <th>Operators / Forms</th>
            </tr>
          </thead>
          <tbody>
            {extractedInternals.precedenceLevels.map((level, idx) => {
              const descMap: Record<string, string> = {
                ZERA_PREC_NONE: 'Non-infix tokens',
                ZERA_PREC_ASSIGNMENT: '= , += , -= , *= , /= , //= , %=',
                ZERA_PREC_CONDITIONAL: 'cond ? thenExpr else elseExpr (right-associative)',
                ZERA_PREC_OR: 'or (short-circuit)',
                ZERA_PREC_AND: 'and (short-circuit)',
                ZERA_PREC_EQUALITY: '== , !=',
                ZERA_PREC_COMPARISON: '< , <= , > , >= , in , instanceof',
                ZERA_PREC_RANGE: '.. (inclusive) , ... (exclusive)',
                ZERA_PREC_BIT_OR: '|',
                ZERA_PREC_BIT_XOR: '^',
                ZERA_PREC_BIT_AND: '&',
                ZERA_PREC_SHIFT: '<< , >>',
                ZERA_PREC_TERM: '+ , -',
                ZERA_PREC_FACTOR: '* , / , // , %',
                ZERA_PREC_UNARY: '! , - , ~ , prefix ++ , prefix --',
                ZERA_PREC_CALL: '() , [] , . , postfix ++ , postfix -- (same-line)',
                ZERA_PREC_PRIMARY: 'Literals, identifiers, grouping, new, fn(...) lambda',
              };
              return (
                <tr key={level}>
                  <td>{idx}</td>
                  <td><code className="inline-code">{level}</code></td>
                  <td>{descMap[level] || '—'}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (component === 'c-api') {
    return (
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>C Function</th>
              <th>Signature (include/zera.h)</th>
              <th>Source</th>
            </tr>
          </thead>
          <tbody>
            {extractedInternals.cApiFunctions.map((fn) => (
              <tr key={fn.name}>
                <td><code className="inline-code">{fn.name}</code></td>
                <td><code style={{ fontSize: '12px' }}>{fn.signature}</code></td>
                <td><SourceLink source={fn.source} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (component === 'builtins-overview') {
    return (
      <div className="card-grid-3">
        <div className="card">
          <h3>Global Functions</h3>
          <p>{extractedBuiltins.length} built-in functions in <code className="inline-code">src/vm/zera_builtins.c</code></p>
        </div>
        <div className="card">
          <h3>Exception Classes</h3>
          <p>{extractedExceptions.length} exception types inheriting from <code className="inline-code">Exception</code></p>
        </div>
        <div className="card">
          <h3>Native Methods</h3>
          <p>
            Array ({extractedMethods.Array.length}), Map ({extractedMethods.Map.length}), String ({extractedMethods.String.length}), Range ({extractedMethods.Range.length})
          </p>
        </div>
      </div>
    );
  }

  if (component === 'builtins-list') {
    return (
      <div>
        {extractedBuiltins.map((b) => {
          const doc = docBuiltins[b.name];
          return (
            <div key={b.name} id={`builtin-${b.name}`} className="api-entry">
              <div className="api-entry-head">
                <span className="api-sig">{doc?.signature || `${b.name}(...)`}</span>
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  <SourceLink source={b.implSource} label={`impl: ${b.cImpl}`} />
                  <SourceLink source={b.source} label={`reg: L${b.source.line}`} />
                </div>
              </div>
              <p style={{ margin: '0 0 10px' }}>{doc?.description || 'No description available.'}</p>
              {doc?.params && doc.params.length > 0 && (
                <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                  <strong>Parameters:</strong>{' '}
                  {doc.params.map((p: any, idx: number) => (
                    <span key={p.name}>
                      {idx > 0 ? '; ' : ''}
                      <code className="inline-code">{p.rest ? `...${p.name}` : p.name}: {p.type}</code> — {p.description}
                    </span>
                  ))}
                </p>
              )}
              <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                <strong>Returns:</strong> <code className="inline-code">{doc?.returnType || 'Any'}</code>
                {doc?.errors && doc.errors.length > 0 && (
                  <>
                    {' · '}<strong>Errors:</strong> {doc.errors.join(' ')}
                  </>
                )}
              </p>
              {doc?.example?.code && (
                <ZeraCodeBlock
                  code={doc.example.code}
                  fileName={`${b.name}_example.zera`}
                  runnable
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (component === 'exceptions-list') {
    return (
      <div>
        {extractedExceptions.map((exc) => {
          const doc = docExceptions[exc.name];
          return (
            <div key={exc.name} id={`exc-${exc.name}`} className="api-entry">
              <div className="api-entry-head">
                <span className="api-sig">
                  class {exc.name}{exc.parent ? ` of ${exc.parent}` : ''}
                </span>
                <SourceLink source={exc.source} />
              </div>
              <p style={{ margin: '0 0 10px' }}>{doc?.description}</p>
              {doc?.example?.code && (
                <ZeraCodeBlock
                  code={doc.example.code}
                  fileName={`${exc.name.toLowerCase()}.zera`}
                  runnable
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  if (component.startsWith('methods-')) {
    const typeName = component.replace('methods-', '') as 'Array' | 'Map' | 'String' | 'Range';
    const list = extractedMethods[typeName] || [];
    const docTable = docMethods[typeName] || {};
    return (
      <div>
        {list.map((m) => {
          const doc = docTable[m.name];
          return (
            <div key={m.name} id={`method-${typeName}-${m.name}`} className="api-entry">
              <div className="api-entry-head">
                <span className="api-sig">{doc?.signature || `${typeName}.${m.name}(...)`}</span>
                <SourceLink source={m.implSource} label={`${m.cImpl} (L${m.implSource.line})`} />
              </div>
              <p style={{ margin: '0 0 8px' }}>{doc?.description}</p>
              <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                <strong>Returns:</strong> <code className="inline-code">{doc?.returnType || 'Any'}</code>
                {doc?.errors && doc.errors.length > 0 && (
                  <> · <strong>Errors:</strong> {doc.errors.join(' ')}</>
                )}
              </p>
              {doc?.example?.code && (
                <ZeraCodeBlock
                  code={doc.example.code}
                  fileName={`${typeName.toLowerCase()}_${m.name}.zera`}
                  runnable
                />
              )}
            </div>
          );
        })}
      </div>
    );
  }

  return (
    <div className="callout">
      API block <code className="inline-code">{component}</code> ({apiMeta.version})
    </div>
  );
}
