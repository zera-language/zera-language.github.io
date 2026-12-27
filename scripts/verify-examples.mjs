import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath, pathToFileURL } from 'node:url';
import ts from 'typescript';
import { resolveZeraRepoRoot } from './source-extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = resolveZeraRepoRoot(websiteRoot);

const dataDir = path.join(websiteRoot, 'src', 'data', 'api');
const builtinsData = JSON.parse(fs.readFileSync(path.join(dataDir, 'builtins.json'), 'utf8'));
const apiDocs = {
  builtins: builtinsData.builtins,
  exceptions: builtinsData.exceptions,
  methods: JSON.parse(fs.readFileSync(path.join(dataDir, 'methods.json'), 'utf8')),
  stdlib: JSON.parse(fs.readFileSync(path.join(dataDir, 'stdlib.json'), 'utf8')),
};
const showcaseExamples = JSON.parse(fs.readFileSync(path.join(websiteRoot, 'src', 'data', 'examples.json'), 'utf8'));

// Locate real Zera runtimes (WASM from core repo or bundled public/wasm, plus native executable)
const wasmCandidates = [
  repoRoot ? path.join(repoRoot, 'wasm', 'build', 'zera_web.js') : null,
  path.join(websiteRoot, 'public', 'wasm', 'zera_web.js'),
].filter(Boolean);
const wasmJsPath = wasmCandidates.find((p) => fs.existsSync(p)) || null;
const nativeCandidates = repoRoot
  ? [
      path.join(repoRoot, 'build', 'bin', 'zera.exe'),
      path.join(repoRoot, 'build', 'bin', 'zera'),
    ]
  : [];
const nativeExe = nativeCandidates.find((p) => fs.existsSync(p)) || null;

let zeraWasm = null;
if (wasmJsPath) {
  const { default: createZera } = await import(pathToFileURL(wasmJsPath).href);
  zeraWasm = await createZera();
}

if (!zeraWasm && !nativeExe) {
  console.error('[docs:verify-examples] ERROR: Neither WASM build nor native zera binary is available.');
  process.exit(1);
}

// Collect all examples
const cases = [];

function addCase(id, ex) {
  if (!ex || !ex.code) return;
  cases.push({
    id,
    code: ex.code,
    expectedOutput: ex.expectedOutput ?? null,
    expectedError: ex.expectedError ?? null,
    expectExitCode: ex.expectExitCode ?? 0,
    verify: ex.verify || 'wasm', // 'wasm' | 'native' | 'both' | 'skip-interactive'
  });
}

for (const [name, entry] of Object.entries(apiDocs.builtins || {})) {
  addCase(`builtin:${name}`, entry.example);
}
for (const [name, entry] of Object.entries(apiDocs.exceptions || {})) {
  addCase(`exception:${name}`, entry.example);
}
for (const [typeName, table] of Object.entries(apiDocs.methods || {})) {
  for (const [mName, entry] of Object.entries(table)) {
    addCase(`method:${typeName}.${mName}`, entry.example);
  }
}
for (const [modName, mod] of Object.entries(apiDocs.stdlib || {})) {
  addCase(`stdlib-mod:${modName}`, mod.example);
  for (const [fnName, fn] of Object.entries(mod.functions || {})) {
    addCase(`stdlib:${modName}.${fnName}`, fn.example);
  }
  for (const [cName, con] of Object.entries(mod.constants || {})) {
    addCase(`stdlib:${modName}.${cName}`, con.example);
  }
  for (const [clsName, cls] of Object.entries(mod.classes || {})) {
    addCase(`stdlib:${modName}.${clsName}`, cls.example);
  }
}
for (const ex of showcaseExamples.items || []) {
  addCase(`showcase:${ex.id}`, ex);
}

// Extract and verify runnable Zera code blocks inside docs/*.ts
const docsDir = path.join(websiteRoot, 'src', 'docs');
const sectionFiles = fs
  .readdirSync(docsDir)
  .filter((f) => f.startsWith('sections') && f.endsWith('.ts'))
  .sort();

for (const file of sectionFiles) {
  const tsSource = fs.readFileSync(path.join(docsDir, file), 'utf8');
  const transpiled = ts.transpileModule(tsSource, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = await import(`data:text/javascript;base64,${Buffer.from(transpiled, 'utf8').toString('base64')}`);
  for (const pages of Object.values(mod)) {
    if (!Array.isArray(pages)) continue;
    for (const page of pages) {
      for (const section of page.sections || []) {
        let blockIdx = 0;
        for (const block of section.blocks || []) {
          if (block.type === 'code' && block.runnable && (!block.language || block.language === 'zera')) {
            addCase(`doc:${page.slug}#${section.id}:${blockIdx}`, {
              code: block.code,
              verify: 'wasm',
              expectExitCode: block.expectExitCode ?? 0,
            });
          }
          blockIdx++;
        }
      }
    }
  }
}

let passed = 0;
let skipped = 0;
const failures = [];

function runNative(code) {
  try {
    const stdout = execFileSync(nativeExe, ['-e', code], {
      cwd: repoRoot,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'pipe'],
      timeout: 5000,
    });
    return { exitCode: 0, stdout: stdout.trim(), stderr: '' };
  } catch (err) {
    return {
      exitCode: err.status ?? 70,
      stdout: (err.stdout || '').toString().trim(),
      stderr: (err.stderr || '').toString().trim(),
    };
  }
}

for (const c of cases) {
  if (c.verify === 'skip-interactive') {
    skipped++;
    continue;
  }

  let res = null;
  if ((c.verify === 'wasm' || c.verify === 'both') && zeraWasm) {
    const r = zeraWasm.run(c.code);
    res = {
      exitCode: r.exitCode,
      stdout: (r.stdout || '').trim(),
      stderr: (r.stderr || '').trim(),
      engine: 'wasm',
    };
  } else if (nativeExe) {
    const r = runNative(c.code);
    res = { ...r, engine: 'native' };
  } else {
    skipped++;
    continue;
  }

  if (res.exitCode !== c.expectExitCode) {
    failures.push(`${c.id} (${res.engine}): expected exit ${c.expectExitCode}, got ${res.exitCode}\nstderr: ${res.stderr}`);
    continue;
  }
  if (c.expectedOutput !== null && !res.stdout.includes(c.expectedOutput.trim())) {
    failures.push(
      `${c.id} (${res.engine}): stdout mismatch.\n  expected to contain: ${JSON.stringify(c.expectedOutput)}\n  actual: ${JSON.stringify(res.stdout)}`
    );
    continue;
  }
  if (c.expectedError !== null && !res.stderr.includes(c.expectedError)) {
    failures.push(
      `${c.id} (${res.engine}): stderr mismatch.\n  expected to contain: ${JSON.stringify(c.expectedError)}\n  actual: ${JSON.stringify(res.stderr)}`
    );
    continue;
  }
  passed++;
}

if (failures.length > 0) {
  console.error(`[docs:verify-examples] FAILED ${failures.length} of ${cases.length} examples:`);
  for (const f of failures) console.error('  ' + f);
  process.exit(1);
}

console.log(
  `[docs:verify-examples] OK — ${passed} examples compiled & executed against real Zera runtime ` +
    `(${skipped} interactive/host-only skipped).`
);
