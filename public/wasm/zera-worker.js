let zeraModule = null;
let session = null;

async function ensureInitialized() {
  if (zeraModule) return zeraModule;
  const mod = await import('./zera_web.js');
  const createZera = mod.default;
  zeraModule = await createZera();
  return zeraModule;
}

self.onmessage = async (event) => {
  const { id, type, code, persistent } = event.data || {};
  try {
    const zera = await ensureInitialized();

    if (type === 'init') {
      self.postMessage({ id, ok: true, version: zera.version() });
      return;
    }

    if (type === 'reset') {
      if (session) {
        session.reset();
      } else {
        session = zera.createSession();
      }
      self.postMessage({ id, ok: true, version: zera.version() });
      return;
    }

    if (type === 'run') {
      const t0 = performance.now();
      let res;
      if (persistent) {
        if (!session) session = zera.createSession();
        res = session.eval(String(code ?? ''));
      } else {
        res = zera.run(String(code ?? ''));
      }
      const elapsedMs = performance.now() - t0;
      self.postMessage({
        id,
        ok: true,
        version: zera.version(),
        result: {
          ok: Boolean(res.ok),
          exitCode: Number(res.exitCode),
          stdout: String(res.stdout || ''),
          stderr: String(res.stderr || ''),
          elapsedMs,
        },
      });
    }
  } catch (err) {
    if (err instanceof WebAssembly.RuntimeError || err instanceof WebAssembly.LinkError) {
      zeraModule = null;
      session = null;
    }
    self.postMessage({
      id,
      ok: false,
      error: err instanceof Error ? err.message : String(err),
    });
  }
};
