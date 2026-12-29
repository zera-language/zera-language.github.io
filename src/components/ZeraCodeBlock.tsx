import { useMemo, useState } from 'react';
import { Play, RotateCcw, Copy, Check, Terminal } from 'lucide-react';
import { tokenizeCode } from '../lib/zeraHighlight';
import { zeraWasm, type WasmExecResult } from '../lib/wasmRunner';
import { useAppContext } from '../i18n/I18nContext';

interface ZeraCodeBlockProps {
  code: string;
  fileName?: string;
  language?: 'zera' | 'c' | 'cpp' | 'bash' | 'json' | 'text';
  runnable?: boolean;
  lineNumbers?: boolean;
}

export function ZeraCodeBlock({
  code,
  fileName,
  language = 'zera',
  runnable = false,
  lineNumbers = false,
}: ZeraCodeBlockProps) {
  const { t } = useAppContext();
  const [copied, setCopied] = useState(false);
  const [running, setRunning] = useState(false);
  const [execResult, setExecResult] = useState<WasmExecResult | null>(null);

  const tokenizedLines = useMemo(() => tokenizeCode(code, language), [code, language]);

  async function handleCopy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // Clipboard might be restricted in insecure context.
    }
  }

  async function handleRun() {
    if (running) return;
    setRunning(true);
    const res = await zeraWasm.runCode(code, false);
    setExecResult(res);
    setRunning(false);
  }

  function handleReset() {
    setExecResult(null);
  }

  return (
    <div className="code-card">
      <div className="code-card-header">
        <div className="code-card-title">
          <Terminal size={13} />
          <span>{fileName || language}</span>
        </div>
        <div className="code-card-actions">
          {runnable && language === 'zera' && (
            <>
              <button
                type="button"
                className="btn btn-sm btn-primary"
                onClick={handleRun}
                disabled={running}
              >
                <Play size={12} />
                <span>{running ? t.actions.running : t.actions.run}</span>
              </button>
              {execResult && (
                <button type="button" className="btn btn-sm" onClick={handleReset} title={t.actions.reset}>
                  <RotateCcw size={12} />
                </button>
              )}
            </>
          )}
          <button type="button" className="btn btn-sm" onClick={handleCopy}>
            {copied ? <Check size={12} /> : <Copy size={12} />}
            <span>{copied ? t.actions.copied : t.actions.copy}</span>
          </button>
        </div>
      </div>

      <pre className="code-pre">
        <code>
          {tokenizedLines.map((lineTokens, idx) => (
            <div className="code-line" key={idx}>
              {lineNumbers && <span className="code-ln">{idx + 1}</span>}
              <span>
                {lineTokens.length > 0 && !(lineTokens.length === 1 && lineTokens[0].text === '')
                  ? lineTokens.map((tok, tIdx) =>
                      tok.cls ? (
                        <span
                          key={tIdx}
                          style={{
                            color: `var(--${tok.cls})`,
                            fontWeight: tok.cls === 'tok-kw' ? 500 : undefined,
                            fontStyle: tok.cls === 'tok-comment' ? 'italic' : undefined,
                          }}
                        >
                          {tok.text}
                        </span>
                      ) : (
                        <span key={tIdx}>{tok.text}</span>
                      )
                    )
                  : ' '}
              </span>
            </div>
          ))}
        </code>
      </pre>

      {execResult && (
        <div className="code-output" aria-live="polite">
          <div className="code-output-meta">
            <span>{t.runner.wasmHint}</span>
            <span className={execResult.ok ? 'status-ok' : 'status-err'}>
              {t.runner.exitCode} {execResult.exitCode} · {execResult.elapsedMs.toFixed(1)} ms
            </span>
          </div>
          {execResult.stdout && <pre>{execResult.stdout}</pre>}
          {execResult.stderr && <pre className="status-err">{execResult.stderr}</pre>}
          {!execResult.stdout && !execResult.stderr && (
            <span style={{ color: 'var(--text-muted)' }}>{t.runner.noOutput}</span>
          )}
        </div>
      )}
    </div>
  );
}
