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
} from '../lib/apiData';
import { ZeraCodeBlock } from './ZeraCodeBlock';
import { useAppContext } from '../i18n/I18nContext';
import { builtinAr, categoryAr, exceptionAr, keywordAr, methodAr, parameterAr } from '../i18n/coreApiAr';

export function ApiBlocks({ component }: { component: string }) {
  const { locale } = useAppContext();
  const isAr = locale === 'ar';
  const labels = isAr
    ? { keyword: 'الكلمة المحجوزة', token: 'Token', category: 'الفئة', syntax: 'الصياغة', description: 'الوصف', level: 'المستوى', grammar: 'مستوى القواعد', forms: 'المعاملات / الصيغ', cFunction: 'دالة C', signature: 'التوقيع', global: 'الدوال العامة', builtins: 'الدوال المدمجة', exceptions: 'أصناف الاستثناءات', methods: 'الطرائق', parameters: 'المعاملات', returns: 'القيمة المعادة', errors: 'الأخطاء', noDescription: 'لا يوجد وصف متاح.' }
    : { keyword: 'Keyword', token: 'Token', category: 'Category', syntax: 'Syntax', description: 'Description', level: 'Level', grammar: 'Grammar level', forms: 'Operators / Forms', cFunction: 'C Function', signature: 'Signature', global: 'Global Functions', builtins: 'built-in functions', exceptions: 'Exception Classes', methods: 'Native Methods', parameters: 'Parameters', returns: 'Returns', errors: 'Errors', noDescription: 'No description available.' };
  if (component === 'keywords') {
    return (
      <div className="data-table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>{labels.keyword}</th><th>{labels.token}</th><th>{labels.category}</th><th>{labels.syntax}</th><th>{labels.description}</th>
            </tr>
          </thead>
          <tbody>
            {extractedKeywords.map((kw) => {
              const doc = docKeywords[kw.keyword];
              return (
                <tr key={kw.keyword} id={`kw-${kw.keyword}`}>
                  <td><code className="inline-code">{kw.keyword}</code></td>
                  <td><code className="inline-code">{kw.token}</code></td>
                  <td>{isAr ? (categoryAr[doc?.category || ''] || doc?.category || '—') : (doc?.category || '—')}</td>
                  <td><code className="inline-code">{doc?.syntax || kw.keyword}</code></td>
                  <td>{isAr ? (keywordAr[kw.keyword] || doc?.description || 'لا يوجد وصف متاح.') : (doc?.description || 'Incomplete documentation.')}</td>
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
              <th>{labels.level}</th><th>{labels.grammar}</th><th>{labels.forms}</th>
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
              <th>{labels.cFunction}</th><th>{labels.signature}</th>
            </tr>
          </thead>
          <tbody>
            {extractedInternals.cApiFunctions.map((fn) => (
              <tr key={fn.name}>
                <td><code className="inline-code">{fn.name}</code></td>
                <td><code style={{ fontSize: '12px' }}>{fn.signature}</code></td>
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
          <h3>{labels.global}</h3>
          <p>{extractedBuiltins.length} {labels.builtins}.</p>
        </div>
        <div className="card">
          <h3>{labels.exceptions}</h3>
          <p>{extractedExceptions.length} exception types inheriting from <code className="inline-code">Exception</code></p>
        </div>
        <div className="card">
          <h3>{labels.methods}</h3>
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
              </div>
              <p style={{ margin: '0 0 10px' }}>{isAr ? (builtinAr[b.name] || `تشرح هذه الصفحة سلوك الدالة ${b.name} في برنامج Zera.`) : (doc?.description || labels.noDescription)}</p>
              {doc?.params && doc.params.length > 0 && (
                <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                  <strong>{labels.parameters}:</strong>{' '}
                  {doc.params.map((p: any, idx: number) => (
                    <span key={p.name}>
                      {idx > 0 ? '; ' : ''}
                      <code className="inline-code">{p.rest ? `...${p.name}` : p.name}: {p.type}</code> — {isAr ? parameterAr(p.name, p.type) : p.description}
                    </span>
                  ))}
                </p>
              )}
              <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                <strong>{labels.returns}:</strong> <code className="inline-code">{doc?.returnType || 'Any'}</code>
                {doc?.errors && doc.errors.length > 0 && (
                  <>
                    {' · '}<strong>{labels.errors}:</strong> {doc.errors.join(' ')}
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
              </div>
              <p style={{ margin: '0 0 10px' }}>{isAr ? (exceptionAr[exc.name] || `يمثل ${exc.name} نوعاً من الأخطاء يمكن التقاطه داخل catch.`) : doc?.description}</p>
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
              </div>
              <p style={{ margin: '0 0 8px' }}>{isAr ? methodAr(typeName, m.name) : doc?.description}</p>
              <p style={{ margin: '0 0 8px', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
                <strong>{labels.returns}:</strong> <code className="inline-code">{doc?.returnType || 'Any'}</code>
                {doc?.errors && doc.errors.length > 0 && (
                  <> · <strong>{labels.errors}:</strong> {doc.errors.join(' ')}</>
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
