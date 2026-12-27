import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { resolveZeraRepoRoot } from './source-extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = resolveZeraRepoRoot(websiteRoot);
const wasmBuildDir = repoRoot ? path.join(repoRoot, 'wasm', 'build') : null;
const outDir = path.join(websiteRoot, 'public', 'wasm');

const ARTIFACTS = ['zera_web.js', 'zera_web.wasm'];

fs.mkdirSync(outDir, { recursive: true });

if (!wasmBuildDir || !fs.existsSync(path.join(wasmBuildDir, 'zera_web.js'))) {
  const alreadyPresent = ARTIFACTS.every((f) => fs.existsSync(path.join(outDir, f)));
  if (alreadyPresent) {
    console.log('[sync:wasm] Zera wasm/build not found; using bundled artifacts in public/wasm/.');
    process.exit(0);
  }
}

let copied = 0;
let missing = [];

for (const file of ARTIFACTS) {
  const src = wasmBuildDir ? path.join(wasmBuildDir, file) : '';
  const dst = path.join(outDir, file);
  if (src && fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
    copied++;
  } else {
    missing.push(src || path.join('public', 'wasm', file));
  }
}

const manifest = {
  available: missing.length === 0,
  artifacts: ARTIFACTS,
  syncedAt: new Date().toISOString(),
};
fs.writeFileSync(path.join(outDir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');

if (missing.length === 0) {
  console.log(`[sync:wasm] Synced ${copied} artifacts to public/wasm/`);
} else {
  console.warn('[sync:wasm] WASM build artifacts not found; playground will show unavailable state:');
  for (const m of missing) console.warn(`  missing: ${m}`);
}
