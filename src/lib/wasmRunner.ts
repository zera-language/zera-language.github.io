export interface WasmExecResult {
  ok: boolean;
  exitCode: number;
  stdout: string;
  stderr: string;
  elapsedMs: number;
  version?: string;
}

export interface WasmManifest {
  available: boolean;
  artifacts?: string[];
}

export type WasmAvailability = 'idle' | 'loading' | 'ready' | 'unavailable';

const DEFAULT_TIMEOUT_MS = 4000;

class ZeraWasmService {
  private worker: Worker | null = null;
  private initPromise: Promise<string> | null = null;
  private availability: WasmAvailability = 'idle';
  private versionStr: string | null = null;
  private nextId = 1;
  private pending = new Map<
    number,
    {
      resolve: (data: any) => void;
      reject: (err: Error) => void;
      timer: number;
    }
  >();

  private getBaseUrl(): string {
    const base = import.meta.env.BASE_URL || '/';
    return base.endsWith('/') ? base : `${base}/`;
  }

  public getStatus(): { availability: WasmAvailability; version: string | null } {
    return { availability: this.availability, version: this.versionStr };
  }

  private terminateWorker(reason: string) {
    if (this.worker) {
      this.worker.terminate();
      this.worker = null;
    }
    this.initPromise = null;
    for (const [id, entry] of this.pending.entries()) {
      window.clearTimeout(entry.timer);
      entry.reject(new Error(reason));
      this.pending.delete(id);
    }
  }

  private spawnWorker(): Worker {
    const workerUrl = `${this.getBaseUrl()}wasm/zera-worker.js`;
    const worker = new Worker(workerUrl, { type: 'module' });
    worker.onmessage = (ev: MessageEvent) => {
      const msg = ev.data || {};
      const entry = this.pending.get(msg.id);
      if (!entry) return;
      window.clearTimeout(entry.timer);
      this.pending.delete(msg.id);
      if (msg.ok) {
        entry.resolve(msg);
      } else {
        entry.reject(new Error(msg.error || 'WASM execution error.'));
      }
    };
    worker.onerror = () => {
      this.availability = 'unavailable';
      this.terminateWorker('WebAssembly worker failed to load.');
    };
    return worker;
  }

  private sendRequest(payload: Record<string, unknown>, timeoutMs = DEFAULT_TIMEOUT_MS): Promise<any> {
    return new Promise((resolve, reject) => {
      if (!this.worker) {
        this.worker = this.spawnWorker();
      }
      const id = this.nextId++;
      const timer = window.setTimeout(() => {
        this.pending.delete(id);
        this.terminateWorker(`Execution timed out after ${timeoutMs} ms.`);
        reject(new Error(`Execution timed out after ${timeoutMs} ms (worker terminated).`));
      }, timeoutMs);

      this.pending.set(id, { resolve, reject, timer });
      this.worker.postMessage({ id, ...payload });
    });
  }

  public async ensureReady(): Promise<string> {
    if (this.availability === 'ready' && this.versionStr) return this.versionStr;
    if (this.initPromise) return this.initPromise;

    this.availability = 'loading';
    this.initPromise = (async () => {
      try {
        const manifestRes = await fetch(`${this.getBaseUrl()}wasm/manifest.json`);
        if (manifestRes.ok) {
          const manifest = (await manifestRes.json()) as WasmManifest;
          if (!manifest.available) {
            throw new Error('WASM build artifacts are not present.');
          }
        }
        const msg = await this.sendRequest({ type: 'init' }, 15000);
        this.versionStr = msg.version || '1.0.0';
        this.availability = 'ready';
        return this.versionStr!;
      } catch (err) {
        this.availability = 'unavailable';
        this.initPromise = null;
        throw err instanceof Error ? err : new Error(String(err));
      }
    })();

    return this.initPromise;
  }

  public async runCode(code: string, persistent = false): Promise<WasmExecResult> {
    await this.ensureReady();
    try {
      const msg = await this.sendRequest({ type: 'run', code, persistent }, DEFAULT_TIMEOUT_MS);
      return {
        ...msg.result,
        version: msg.version || this.versionStr || undefined,
      };
    } catch (err) {
      return {
        ok: false,
        exitCode: 124,
        stdout: '',
        stderr: err instanceof Error ? err.message : String(err),
        elapsedMs: DEFAULT_TIMEOUT_MS,
      };
    }
  }

  public async resetSession(): Promise<void> {
    await this.ensureReady();
    await this.sendRequest({ type: 'reset' }, 5000);
  }
}

export const zeraWasm = new ZeraWasmService();
