import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractRepositoryApi, resolveZeraRepoRoot } from './source-extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = resolveZeraRepoRoot(websiteRoot);
if (!repoRoot) {
  console.error('[docs:check] ERROR: Zera source repo not found. Set ZERA_REPO_DIR or place zera/ next to zera-website/.');
  process.exit(1);
}

const dataDir = path.join(websiteRoot, 'src', 'data', 'api');
const extracted = extractRepositoryApi(repoRoot);

const apiDocs = {
  version: extracted.meta.version,
  keywords: JSON.parse(fs.readFileSync(path.join(dataDir, 'keywords.json'), 'utf8')),
  ...JSON.parse(fs.readFileSync(path.join(dataDir, 'builtins.json'), 'utf8')),
  methods: JSON.parse(fs.readFileSync(path.join(dataDir, 'methods.json'), 'utf8')),
  stdlib: JSON.parse(fs.readFileSync(path.join(dataDir, 'stdlib.json'), 'utf8')),
};

const errors = [];
const warnings = [];

function checkSync(label, sourceNames, docRecord) {
  const docKeys = Object.keys(docRecord || {});
  const srcSet = new Set(sourceNames);
  const docSet = new Set(docKeys);

  for (const name of sourceNames) {
    if (!docSet.has(name)) {
      errors.push(`[MISSING IN DOCS] ${label}: '${name}' exists in source but is not documented.`);
    }
  }
  for (const name of docKeys) {
    if (!srcSet.has(name)) {
      errors.push(`[STALE IN DOCS] ${label}: '${name}' is documented but missing from source.`);
    }
  }
}

function verifySourceRef(label, ref) {
  if (!ref || !ref.file) {
    errors.push(`[MISSING SOURCE REF] ${label}`);
    return;
  }
  const abs = path.join(repoRoot, ref.file);
  if (!fs.existsSync(abs)) {
    errors.push(`[BAD SOURCE FILE] ${label}: ${ref.file} does not exist.`);
    return;
  }
  const lineCount = fs.readFileSync(abs, 'utf8').split(/\r?\n/).length;
  if (typeof ref.line !== 'number' || ref.line < 1 || ref.line > lineCount) {
    errors.push(`[BAD SOURCE LINE] ${label}: ${ref.file}:${ref.line} (max ${lineCount}).`);
  }
}

// 1. Version check
if (apiDocs.version !== extracted.meta.version) {
  errors.push(`[VERSION MISMATCH] api-docs.json has '${apiDocs.version}', include/zera.h has '${extracted.meta.version}'.`);
}

// 2. Keywords check
checkSync(
  'keywords',
  extracted.keywords.map((k) => k.keyword),
  apiDocs.keywords
);
for (const k of extracted.keywords) verifySourceRef(`keyword:${k.keyword}`, k.source);

// 3. Builtins check
checkSync(
  'builtins',
  extracted.builtins.map((b) => b.name),
  apiDocs.builtins
);
for (const b of extracted.builtins) {
  verifySourceRef(`builtin:${b.name}`, b.source);
  verifySourceRef(`builtin-impl:${b.name}`, b.implSource);
  const doc = apiDocs.builtins?.[b.name];
  if (doc && b.arity >= 0 && Array.isArray(doc.params)) {
    const requiredAndOptional = doc.params.length;
    if (requiredAndOptional !== b.arity) {
      errors.push(
        `[ARITY MISMATCH] builtin '${b.name}': source arity=${b.arity}, docs params=${requiredAndOptional}`
      );
    }
  }
}

// 4. Exceptions check
checkSync(
  'exceptions',
  extracted.exceptions.map((e) => e.name),
  apiDocs.exceptions
);
for (const e of extracted.exceptions) verifySourceRef(`exception:${e.name}`, e.source);

// 5. Native methods check (Array, Map, String, Range)
for (const typeName of ['Array', 'Map', 'String', 'Range']) {
  const srcList = extracted.methods[typeName] || [];
  const docMap = apiDocs.methods?.[typeName] || {};
  checkSync(`methods.${typeName}`, srcList.map((m) => m.name), docMap);
  for (const m of srcList) {
    verifySourceRef(`method:${typeName}.${m.name}`, m.source);
    verifySourceRef(`method-impl:${typeName}.${m.name}`, m.implSource);
  }
}

// 6. Standard library check (modules, functions, constants, classes, class methods, signatures)
checkSync(
  'stdlib.modules',
  extracted.stdlib.map((m) => m.name),
  apiDocs.stdlib
);

for (const mod of extracted.stdlib) {
  const docMod = apiDocs.stdlib?.[mod.name];
  if (!docMod) continue;

  checkSync(
    `stdlib.${mod.name}.functions`,
    mod.functions.map((f) => f.name),
    docMod.functions
  );
  checkSync(
    `stdlib.${mod.name}.constants`,
    mod.constants.map((c) => c.name),
    docMod.constants
  );
  checkSync(
    `stdlib.${mod.name}.classes`,
    mod.classes.map((c) => c.name),
    docMod.classes
  );

  for (const fn of mod.functions) {
    verifySourceRef(`stdlib:${mod.name}.${fn.name}`, fn.source);
    if (fn.cSource) verifySourceRef(`stdlib-c:${mod.name}.${fn.name}`, fn.cSource);

    const docFn = docMod.functions?.[fn.name];
    if (!docFn || !Array.isArray(docFn.params)) continue;

    if (fn.kind === 'zera-fn') {
      if (docFn.params.length !== fn.params.length) {
        errors.push(
          `[SIGNATURE MISMATCH] ${mod.name}.${fn.name}: source has ${fn.params.length} params, docs has ${docFn.params.length}`
        );
      } else {
        for (let i = 0; i < fn.params.length; i++) {
          if (docFn.params[i].name !== fn.params[i].name ||
              Boolean(docFn.params[i].rest) !== Boolean(fn.params[i].isRest)) {
            errors.push(
              `[PARAM MISMATCH] ${mod.name}.${fn.name} param #${i + 1}: ` +
                `source='${fn.params[i].isRest ? '...' : ''}${fn.params[i].name}', ` +
                `docs='${docFn.params[i].rest ? '...' : ''}${docFn.params[i].name}'`
            );
          }
        }
      }
    } else if (fn.kind === 'native-reexport' && typeof fn.arity === 'number' && fn.arity >= 0) {
      if (docFn.params.length !== fn.arity) {
        errors.push(
          `[ARITY MISMATCH] ${mod.name}.${fn.name}: C arity=${fn.arity}, docs params=${docFn.params.length}`
        );
      }
    }
  }

  for (const cls of mod.classes) {
    verifySourceRef(`stdlib:${mod.name}.${cls.name}`, cls.source);
    const docCls = docMod.classes?.[cls.name];
    if (!docCls) continue;
    checkSync(
      `stdlib.${mod.name}.${cls.name}.methods`,
      cls.methods.map((m) => m.name),
      docCls.methods || {}
    );
    for (const m of cls.methods) {
      verifySourceRef(`stdlib:${mod.name}.${cls.name}.${m.name}`, m.source);
      const docM = docCls.methods?.[m.name];
      if (docM && Array.isArray(docM.params) && docM.params.length !== m.params.length) {
        errors.push(
          `[METHOD SIGNATURE MISMATCH] ${mod.name}.${cls.name}.${m.name}: ` +
            `source has ${m.params.length} params, docs has ${docM.params.length}`
        );
      }
    }
  }
}

// 7. Check generated JSON is up to date
const genPath = path.join(websiteRoot, 'src', 'generated', 'zera-api.generated.json');
if (!fs.existsSync(genPath)) {
  errors.push('[GENERATED MISSING] Run `npm run docs:generate` to build src/generated/zera-api.generated.json.');
} else {
  const gen = JSON.parse(fs.readFileSync(genPath, 'utf8'));
  if (gen.meta?.version !== extracted.meta.version ||
      gen.builtins?.length !== extracted.builtins.length ||
      gen.stdlib?.length !== extracted.stdlib.length) {
    errors.push('[GENERATED STALE] src/generated/zera-api.generated.json is out of date. Run `npm run docs:generate`.');
  }
}

if (warnings.length > 0) {
  for (const w of warnings) console.warn(w);
}

if (errors.length > 0) {
  console.error(`[docs:check] FAILED with ${errors.length} issue(s):`);
  for (const err of errors) console.error('  ' + err);
  process.exit(1);
}

console.log(
  `[docs:check] OK — 100% synchronized with Zera ${extracted.meta.version}: ` +
    `${extracted.keywords.length} keywords, ${extracted.builtins.length} builtins, ` +
    `${extracted.exceptions.length} exceptions, ` +
    `${Object.values(extracted.methods).reduce((a, b) => a + b.length, 0)} native methods, ` +
    `${extracted.stdlib.length} stdlib modules verified.`
);
