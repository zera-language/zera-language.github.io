import { useEffect, useState } from 'react';
import { Play, RotateCcw, Trash2, Terminal } from 'lucide-react';
import { ZeraEditor } from '../components/ZeraEditor';
import { showcaseExamples } from '../lib/apiData';
import { zeraWasm, type WasmAvailability, type WasmExecResult } from '../lib/wasmRunner';
import { useAppContext } from '../i18n/I18nContext';

export function PlaygroundPage() {
  const { t } = useAppContext();
  const [selectedId, setSelectedId] = useState(showcaseExamples[0].id);
  const [code, setCode] = useState(showcaseExamples[0].code);
  const [persistent, setPersistent] = useState(false);
  const [availability, setAvailability] = useState<WasmAvailability>('loading');
  const [wasmVersion, setWasmVersion] = useState<string | null>(null);
  const [initError, setInitError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [result, setResult] = useState<WasmExecResult | null>(null);
  const [statusNote, setStatusNote] = useState<string | null>(null);

  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    let cancelled = false;
    zeraWasm
      .ensureReady()
      .then((ver) => {
        if (!cancelled) {
          setWasmVersion(ver);
          setAvailability('ready');
        }
      })
      .catch((err) => {
        if (!cancelled) {
          setAvailability('unavailable');
          setInitError(err instanceof Error ? err.message : String(err));
        }
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRun() {
    if (running || availability !== 'ready') return;
    setRunning(true);
    setStatusNote(null);
    const res = await zeraWasm.runCode(code, persistent);
    setResult(res);
    setRunning(false);
  }

  async function handleResetSession() {
    if (availability !== 'ready') return;
    await zeraWasm.resetSession();
    setStatusNote(t.runner.sessionReset);
  }

  function handlePresetChange(id: string) {
    setSelectedId(id);
    const found = showcaseExamples.find((e) => e.id === id);
    if (found) setCode(found.code);
  }

  return (
    <div className="playground-shell">
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: '12px', marginBottom: '14px' }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '1.5rem' }}>{t.nav.playground}</h1>
          <p style={{ margin: '4px 0 0', fontSize: '13.5px', color: 'var(--text-secondary)' }}>
            {t.runner.wasmHint}
          </p>
        </div>

        <div className="source-badge">
          <span
            style={{
              width: '8px',
              height: '8px',
              borderRadius: '50%',
              background:
                availability === 'ready'
                  ? 'var(--ok)'
                  : availability === 'loading'
                  ? 'var(--warn)'
                  : 'var(--err)',
            }}
          />
          <span>
            {availability === 'ready'
              ? `${t.runner.ready} · v${wasmVersion}`
              : availability === 'loading'
              ? t.runner.loading
              : t.runner.unavailable}
          </span>
        </div>
      </div>

      <div className="playground-toolbar">
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '8px' }}>
          <select
            aria-label="Example presets"
            value={selectedId}
            onChange={(e) => handlePresetChange(e.target.value)}
            className="btn btn-sm"
          >
            {showcaseExamples.map((ex) => (
              <option key={ex.id} value={ex.id}>
                {ex.file} — {ex.title}
              </option>
            ))}
          </select>

          <button
            type="button"
            className="btn btn-sm btn-primary"
            disabled={running || availability !== 'ready'}
            onClick={handleRun}
          >
            <Play size={13} />
            <span>{running ? t.actions.running : t.actions.run} (Ctrl+Enter)</span>
          </button>

          <button
            type="button"
            className="btn btn-sm"
            disabled={availability !== 'ready'}
            onClick={handleResetSession}
          >
            <RotateCcw size={13} />
            <span>{t.actions.reset}</span>
          </button>

          <button
            type="button"
            className="btn btn-sm"
            onClick={() => {
              setResult(null);
              setStatusNote(null);
            }}
          >
            <Trash2 size={13} />
            <span>{t.actions.clear}</span>
          </button>
        </div>

        <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: 'var(--text-secondary)', cursor: 'pointer' }}>
          <input
            type="checkbox"
            checked={persistent}
            onChange={(e) => setPersistent(e.target.checked)}
          />
          <span>{t.runner.persistentSession}</span>
        </label>
      </div>

      <div className="playground-grid">
        <div className="playground-pane">
          <div className="pane-bar">
            <span>editor.zera</span>
            <span>UTF-8 · Zera</span>
          </div>
          {mounted ? (
            <ZeraEditor value={code} onChange={setCode} onRunShortcut={handleRun} />
          ) : (
            <pre className="code-pre" style={{ margin: 0, padding: '12px 16px' }}>
              <code>{code}</code>
            </pre>
          )}
        </div>

        <div className="playground-pane">
          <div className="pane-bar">
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
              <Terminal size={13} />
              <span>{t.runner.output} / {t.runner.errors}</span>
            </span>
            {result && (
              <span className={result.ok ? 'status-ok' : 'status-err'}>
                {t.runner.exitCode} {result.exitCode} · {result.elapsedMs.toFixed(1)} ms
              </span>
            )}
          </div>

          <div style={{ padding: '14px 16px', flex: 1, fontFamily: 'var(--font-mono)', fontSize: '13px', overflow: 'auto', direction: 'ltr', textAlign: 'left' }}>
            {availability === 'unavailable' && (
              <div className="callout status-err">
                <strong>{t.runner.unavailable}</strong>
                <div>{initError}</div>
              </div>
            )}
            {statusNote && (
              <div style={{ color: 'var(--text-muted)', marginBottom: '8px' }}>{statusNote}</div>
            )}
            {result ? (
              <>
                {result.stdout && (
                  <pre style={{ margin: '0 0 10px', whiteSpace: 'pre-wrap' }}>{result.stdout}</pre>
                )}
                {result.stderr && (
                  <pre className="status-err" style={{ margin: 0, whiteSpace: 'pre-wrap' }}>
                    {result.stderr}
                  </pre>
                )}
                {!result.stdout && !result.stderr && (
                  <span style={{ color: 'var(--text-muted)' }}>{t.runner.noOutput}</span>
                )}
              </>
            ) : (
              availability !== 'unavailable' && (
                <span style={{ color: 'var(--text-muted)' }}>
                  Click {t.actions.run} or press Ctrl+Enter to execute Zera bytecode via WebAssembly.
                </span>
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
