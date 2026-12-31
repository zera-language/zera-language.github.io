import fs from 'node:fs';
import path from 'node:path';

// The extractor reads a local checkout for verification. Public artifacts never
// receive a language-source URL or line-level provenance.
export const GITHUB_REPO_URL = (process.env.ZERA_REPO_URL || '').replace(/\/+$/, '');
export const GITHUB_BLOB_BASE = GITHUB_REPO_URL ? `${GITHUB_REPO_URL}/blob/main` : '';
export const ORG_REPOS = {
  organization: 'https://github.com/zera-language',
  language: undefined,
  website: 'https://github.com/zera-language/zera-language.github.io',
  siteUrl: 'https://zera-language.github.io',
  packages: 'https://github.com/zera-language/packages',
  editors: 'https://github.com/zera-language/editors',
};

export function resolveZeraRepoRoot(websiteRoot) {
  const candidates = [
    process.env.ZERA_REPO_DIR ? path.resolve(process.env.ZERA_REPO_DIR) : null,
    path.resolve(websiteRoot, '..', 'zera'),
    path.resolve(websiteRoot, '..', 'zera-lang'),
    path.resolve(websiteRoot, 'zera-core'),
    path.resolve(websiteRoot, '..'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (fs.existsSync(path.join(dir, 'include', 'zera.h'))) {
      return dir;
    }
  }
  return null;
}

export function resolvePackagesRepoRoot(websiteRoot) {
  const candidates = [
    process.env.ZERA_PACKAGES_DIR ? path.resolve(process.env.ZERA_PACKAGES_DIR) : null,
    path.resolve(websiteRoot, '..', 'zera-packages'),
    path.resolve(websiteRoot, '..', 'packages'),
    path.resolve(websiteRoot, 'packages-repo'),
  ].filter(Boolean);

  for (const dir of candidates) {
    if (!fs.existsSync(dir)) continue;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    if (entries.some((e) => e.isDirectory() && fs.existsSync(path.join(dir, e.name, 'zpm.json')))) {
      return dir;
    }
  }
  return null;
}

function collectFilesRecursive(baseDir, relPrefix = '') {
  const out = [];
  if (!fs.existsSync(baseDir)) return out;
  for (const entry of fs.readdirSync(baseDir, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
    const rel = relPrefix ? `${relPrefix}/${entry.name}` : entry.name;
    const full = path.join(baseDir, entry.name);
    if (entry.isDirectory()) {
      if (entry.name === 'build' || entry.name === '.git') continue;
      out.push(...collectFilesRecursive(full, rel));
    } else {
      out.push(rel.replace(/\\/g, '/'));
    }
  }
  return out;
}

export function extractRepositoryPackages(packagesRoot) {
  const entries = fs
    .readdirSync(packagesRoot, { withFileTypes: true })
    .filter((d) => d.isDirectory() && !d.name.startsWith('.'))
    .sort((a, b) => a.name.localeCompare(b.name));

  const packages = [];
  for (const dir of entries) {
    const pkgDir = path.join(packagesRoot, dir.name);
    const manifestPath = path.join(pkgDir, 'zpm.json');
    if (!fs.existsSync(manifestPath)) continue;

    const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
    const allFiles = collectFilesRecursive(pkgDir);
    const readmePath = path.join(pkgDir, 'README.md');
    const readme = fs.existsSync(readmePath) ? fs.readFileSync(readmePath, 'utf8') : '';
    const modules = allFiles.filter(
      (f) => f.endsWith('.zera') && !f.startsWith('examples/') && !f.startsWith('test_')
    );
    const examples = allFiles.filter((f) => f.startsWith('examples/') && f.endsWith('.zera'));
    const tests = allFiles.filter((f) => path.basename(f).startsWith('test_') && f.endsWith('.zera'));

    const repoDir = manifest.repository?.directory || dir.name;
    const repoBase = (manifest.repository?.url || ORG_REPOS.packages).replace(/\.git$/, '');

    packages.push({
      dir: dir.name,
      name: manifest.name || dir.name,
      version: manifest.version || '0.0.0',
      type: manifest.type || (manifest.build ? 'native' : 'zera'),
      description: manifest.description || '',
      author:
        typeof manifest.author === 'string'
          ? { name: manifest.author, email: '' }
          : manifest.author || { name: 'Unknown', email: '' },
      license: manifest.license || 'MIT',
      repository: {
        type: manifest.repository?.type || 'git',
        url: manifest.repository?.url || `${ORG_REPOS.packages}.git`,
        directory: repoDir,
        webUrl: `${repoBase}/tree/main/${repoDir}`,
        manifestUrl: `${repoBase}/blob/main/${repoDir}/zpm.json`,
      },
      homepage: manifest.homepage || ORG_REPOS.siteUrl,
      documentation: manifest.documentation || `${ORG_REPOS.siteUrl}/packages/${manifest.name || dir.name}`,
      zera: manifest.zera || { version: '>=1.0.0' },
      build: manifest.build || null,
      dependencies: manifest.dependencies || {},
      modules,
      examples,
      tests,
      readme,
    });
  }

  return {
    repoUrl: ORG_REPOS.packages,
    generatedAt: new Date().toISOString(),
    packages,
  };
}

function readRepoFile(repoRoot, relPath) {
  const abs = path.join(repoRoot, relPath);
  const text = fs.readFileSync(abs, 'utf8');
  return { abs, relPath: relPath.replace(/\\/g, '/'), text, lines: text.split(/\r?\n/) };
}

function findLineNumber(lines, regex, startIdx = 0) {
  for (let i = startIdx; i < lines.length; i++) {
    if (regex.test(lines[i])) return i + 1;
  }
  return 1;
}

function extractVersionAndHeaderApi(repoRoot) {
  const { relPath, text, lines } = readRepoFile(repoRoot, 'include/zera.h');
  const verMatch = text.match(/#define\s+ZERA_VERSION\s+"([^"]+)"/);
  const majorMatch = text.match(/#define\s+ZERA_VERSION_MAJOR\s+(\d+)/);
  const minorMatch = text.match(/#define\s+ZERA_VERSION_MINOR\s+(\d+)/);
  const patchMatch = text.match(/#define\s+ZERA_VERSION_PATCH\s+(\d+)/);
  const apiVerMatch = text.match(/#define\s+ZERA_API_VERSION\s+(\d+)/);

  const errorKinds = [];
  const errEnumMatch = text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraErrorKind;/);
  if (errEnumMatch) {
    for (const line of errEnumMatch[1].split(/\r?\n/)) {
      const m = line.match(/^\s*(ZERA_ERR_[A-Z_]+)/);
      if (m) errorKinds.push(m[1]);
    }
  }

  const cApiFunctions = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(?:ZERA_API\s+|static inline\s+)([^(]+?)\s+(zera_[A-Za-z0-9_]+)\s*\(/);
    if (m) {
      let sig = lines[i].trim();
      let j = i;
      while (!sig.includes(';') && !sig.includes('{') && j + 1 < lines.length) {
        j++;
        sig += ' ' + lines[j].trim();
      }
      sig = sig.replace(/\s+/g, ' ').replace(/\{.*$/, '').replace(/;$/, '').trim();
      cApiFunctions.push({
        name: m[2],
        signature: sig,
        source: { file: relPath, line: i + 1 },
      });
    }
  }

  return {
    version: verMatch ? verMatch[1] : '0.0.0',
    major: majorMatch ? Number(majorMatch[1]) : 0,
    minor: minorMatch ? Number(minorMatch[1]) : 0,
    patch: patchMatch ? Number(patchMatch[1]) : 0,
    apiVersion: apiVerMatch ? Number(apiVerMatch[1]) : 0,
    errorKinds,
    cApiFunctions,
    source: { file: relPath, line: 1 },
  };
}

function extractKeywordsAndTokens(repoRoot) {
  const scannerH = readRepoFile(repoRoot, 'src/compiler/zera_scanner.h');
  const scannerC = readRepoFile(repoRoot, 'src/compiler/zera_scanner.c');

  const keywords = [];
  let inKeywords = false;
  for (let i = 0; i < scannerC.lines.length; i++) {
    const line = scannerC.lines[i];
    if (line.includes('zera_keywords[]')) {
      inKeywords = true;
      continue;
    }
    if (inKeywords) {
      if (line.includes('};')) break;
      const m = line.match(/ZERA_KEYWORD\("([^"]+)",\s*(TOKEN_[A-Z_]+)\)/);
      if (m) {
        keywords.push({
          keyword: m[1],
          token: m[2],
          source: { file: scannerC.relPath, line: i + 1 },
        });
      }
    }
  }

  const tokens = [];
  const tokenEnumMatch = scannerH.text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraTokenType;/);
  if (tokenEnumMatch) {
    const matches = tokenEnumMatch[1].matchAll(/\b(TOKEN_[A-Z0-9_]+)\b/g);
    for (const m of matches) tokens.push(m[1]);
  }

  return { keywords, tokens };
}

function extractParserAndAst(repoRoot) {
  const parserC = readRepoFile(repoRoot, 'src/compiler/zera_parser.c');
  const astH = readRepoFile(repoRoot, 'src/compiler/zera_ast.h');
  const bytecodeH = readRepoFile(repoRoot, 'src/bytecode/zera_bytecode.h');

  const precedenceLevels = [];
  const precMatch = parserC.text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraPrecedence;/);
  if (precMatch) {
    for (const line of precMatch[1].split(/\r?\n/)) {
      const m = line.match(/^\s*(ZERA_PREC_[A-Z_]+)/);
      if (m) precedenceLevels.push(m[1]);
    }
  }

  const exprNodes = [];
  const exprMatch = astH.text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraExprType;/);
  if (exprMatch) {
    for (const m of exprMatch[1].matchAll(/\b(EXPR_[A-Z0-9_]+)\b/g)) {
      exprNodes.push(m[1]);
    }
  }

  const stmtNodes = [];
  const stmtMatch = astH.text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraStmtType;/);
  if (stmtMatch) {
    for (const m of stmtMatch[1].matchAll(/\b(STMT_[A-Z0-9_]+)\b/g)) {
      stmtNodes.push(m[1]);
    }
  }

  const opcodes = [];
  const opMatch = bytecodeH.text.match(/typedef enum\s*\{([\s\S]*?)\}\s*zeraOpCode;/);
  if (opMatch) {
    for (const m of opMatch[1].matchAll(/\b(OP_[A-Z0-9_]+)\b/g)) {
      opcodes.push(m[1]);
    }
  }

  return {
    precedenceLevels,
    exprNodes,
    stmtNodes,
    opcodes,
    sources: {
      parser: parserC.relPath,
      ast: astH.relPath,
      bytecode: bytecodeH.relPath,
    },
  };
}

function extractBuiltinsAndExceptions(repoRoot) {
  const builtinsC = readRepoFile(repoRoot, 'src/vm/zera_builtins.c');

  const builtins = [];
  let inTable = false;
  for (let i = 0; i < builtinsC.lines.length; i++) {
    const line = builtinsC.lines[i];
    if (line.includes('zera_coreBuiltins[]')) {
      inTable = true;
      continue;
    }
    if (inTable) {
      if (line.includes('};')) break;
      const m = line.match(/\{\s*"([^"]+)"\s*,\s*(-?\d+)\s*,\s*(zera_[A-Za-z0-9_]+)\s*\}/);
      if (m) {
        const fnName = m[3];
        const fnLine = findLineNumber(builtinsC.lines, new RegExp(`bool\\s+${fnName}\\s*\\(`));
        builtins.push({
          name: m[1],
          arity: Number(m[2]),
          cImpl: fnName,
          source: { file: builtinsC.relPath, line: i + 1 },
          implSource: { file: builtinsC.relPath, line: fnLine },
        });
      }
    }
  }

  const exceptions = [];
  const baseLine = findLineNumber(builtinsC.lines, /zera_defineExceptionClass\(vm,\s*"Exception"/);
  exceptions.push({
    name: 'Exception',
    parent: null,
    source: { file: builtinsC.relPath, line: baseLine },
  });

  for (let i = 0; i < builtinsC.lines.length; i++) {
    const m = builtinsC.lines[i].match(/\{\s*"([A-Za-z]+Error)"\s*,\s*&vm->([A-Za-z0-9_]+)\s*\}/);
    if (m) {
      exceptions.push({
        name: m[1],
        parent: 'Exception',
        source: { file: builtinsC.relPath, line: i + 1 },
      });
      continue;
    }
    const directM = builtinsC.lines[i].match(/vm->([A-Za-z0-9_]+)\s*=\s*zera_defineExceptionClass\(vm,\s*"([A-Za-z]+Error)",\s*vm->([A-Za-z0-9_]+)\)/);
    if (directM) {
      const parentSlot = directM[3];
      const parentName = parentSlot === 'runtimeErrorClass' ? 'RuntimeError' : 'Exception';
      exceptions.push({
        name: directM[2],
        parent: parentName,
        source: { file: builtinsC.relPath, line: i + 1 },
      });
    }
  }

  return { builtins, exceptions };
}

function extractMethodTable(lines, relPath, tableSymbol) {
  const methods = [];
  let inTable = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (line.includes(`${tableSymbol}[]`)) {
      inTable = true;
      continue;
    }
    if (inTable) {
      if (line.includes('};')) break;
      const m = line.match(/\{\s*"([^"]+)"\s*,\s*(zera_[A-Za-z0-9_]+)\s*\}/);
      if (m) {
        const cImpl = m[2];
        const implLine = findLineNumber(lines, new RegExp(`bool\\s+${cImpl}\\s*\\(`));
        methods.push({
          name: m[1],
          cImpl,
          source: { file: relPath, line: i + 1 },
          implSource: { file: relPath, line: implLine },
        });
      }
    }
  }
  return methods;
}

function extractNativeMethods(repoRoot) {
  const methodsC = readRepoFile(repoRoot, 'src/vm/zera_methods.c');
  return {
    Array: extractMethodTable(methodsC.lines, methodsC.relPath, 'zera_arrayMethods'),
    Map: extractMethodTable(methodsC.lines, methodsC.relPath, 'zera_mapMethods'),
    String: extractMethodTable(methodsC.lines, methodsC.relPath, 'zera_stringMethods'),
    Range: extractMethodTable(methodsC.lines, methodsC.relPath, 'zera_rangeMethods'),
  };
}

function parseParamList(raw) {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  const params = [];
  let cur = '';
  let depth = 0;
  let quote = null;
  for (let i = 0; i < trimmed.length; i++) {
    const ch = trimmed[i];
    if (quote) {
      cur += ch;
      if (ch === '\\' && i + 1 < trimmed.length) {
        cur += trimmed[++i];
      } else if (ch === quote) {
        quote = null;
      }
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      cur += ch;
      continue;
    }
    if (ch === '(' || ch === '[' || ch === '{') depth++;
    if (ch === ')' || ch === ']' || ch === '}') depth--;
    if (ch === ',' && depth === 0) {
      params.push(cur.trim());
      cur = '';
    } else {
      cur += ch;
    }
  }
  if (cur.trim()) params.push(cur.trim());

  return params.map((p) => {
    if (p.startsWith('...')) {
      return { name: p.slice(3).trim(), isRest: true, defaultValue: null };
    }
    const eqIdx = p.indexOf('=');
    if (eqIdx !== -1) {
      return {
        name: p.slice(0, eqIdx).trim(),
        isRest: false,
        defaultValue: p.slice(eqIdx + 1).trim(),
      };
    }
    return { name: p, isRest: false, defaultValue: null };
  });
}

function extractStdlib(repoRoot) {
  const stdDir = path.join(repoRoot, 'stdlib');
  const entries = fs.readdirSync(stdDir, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();

  const modules = [];
  for (const modName of entries) {
    const initRel = `stdlib/${modName}/init.zera`;
    if (!fs.existsSync(path.join(repoRoot, initRel))) continue;
    const initFile = readRepoFile(repoRoot, initRel);

    const cRel = `stdlib/${modName}/${modName}.c`;
    const hasC = fs.existsSync(path.join(repoRoot, cRel));
    const cFile = hasC ? readRepoFile(repoRoot, cRel) : null;

    // Parse native entries from C module
    const nativeEntries = new Map();
    if (cFile) {
      for (let i = 0; i < cFile.lines.length; i++) {
        const fnM = cFile.lines[i].match(/ZERA_MODULE_FN\("([^"]+)"\s*,\s*([A-Za-z0-9_]+)\s*,\s*(-?\d+)\)/);
        if (fnM) {
          const implLine = findLineNumber(cFile.lines, new RegExp(`bool\\s+${fnM[2]}\\s*\\(`));
          nativeEntries.set(fnM[1], {
            kind: 'fn',
            name: fnM[1],
            arity: Number(fnM[3]),
            cImpl: fnM[2],
            source: { file: cFile.relPath, line: implLine > 1 ? implLine : i + 1 },
          });
        }
        const valM = cFile.lines[i].match(/ZERA_MODULE_VAL\("([^"]+)"/);
        if (valM) {
          nativeEntries.set(valM[1], {
            kind: 'val',
            name: valM[1],
            source: { file: cFile.relPath, line: i + 1 },
          });
        }
      }
    }

    // Header comment
    let headerDesc = '';
    if (initFile.lines[0] && initFile.lines[0].startsWith('#')) {
      headerDesc = initFile.lines[0].replace(/^#\s*/, '').trim();
    }

    const functions = [];
    const constants = [];
    const classes = [];

    // Lightweight block-depth tracker so top-level `fn`/`let`/`class` are separated from class methods
    let activeClass = null;
    let blockDepth = 0;

    for (let i = 0; i < initFile.lines.length; i++) {
      const rawLine = initFile.lines[i];
      const stripped = rawLine.replace(/#.*$/, '').trim();
      if (!stripped) continue;

      if (activeClass === null) {
        const clsM = stripped.match(/^class\s+([A-Za-z_][A-Za-z0-9_]*)(?:\s+of\s+([A-Za-z_][A-Za-z0-9_]*))?\s*:/);
        if (clsM) {
          activeClass = {
            name: clsM[1],
            superclass: clsM[2] || null,
            fields: [],
            methods: [],
            source: { file: initFile.relPath, line: i + 1 },
          };
          blockDepth = 1;
          classes.push(activeClass);
          continue;
        }

        const fnM = stripped.match(/^fn\s+([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:/);
        if (fnM) {
          const name = fnM[1];
          const params = parseParamList(fnM[2]);
          const isSingleLine = /\bend\b\s*$/.test(stripped);
          if (!name.startsWith('_')) {
            functions.push({
              name,
              params,
              kind: 'zera-fn',
              source: { file: initFile.relPath, line: i + 1 },
              cSource: nativeEntries.get(name)?.source || null,
            });
          }
          if (!isSingleLine) {
            // Skip until matching `end` for this top-level function (`do:` closes on `while ...` without `:`)
            let fnDepth = 1;
            while (fnDepth > 0 && i + 1 < initFile.lines.length) {
              i++;
              const inner = initFile.lines[i].replace(/#.*$/, '').trim();
              if (!inner) continue;
              if (/^while\b/.test(inner) && !inner.endsWith(':')) {
                fnDepth--;
              } else if (/^(if|while|for|try|match|class)\b.*:/.test(inner) || /^do\s*:/.test(inner) || /\bfn\s*\([^)]*\)\s*:/.test(inner)) {
                if (!/\bend\b\s*$/.test(inner)) fnDepth++;
              } else if (inner === 'end') {
                fnDepth--;
              }
            }
          }
          continue;
        }

        const letAliasM = stripped.match(/^(let|const)\s+([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.+)$/);
        if (letAliasM) {
          const name = letAliasM[2];
          const rhs = letAliasM[3].trim();
          if (name.startsWith('_')) continue;

          // Match `_mod.symbol` or `aliasName`
          const natRefM = rhs.match(/^_[a-z]+\.([A-Za-z_][A-Za-z0-9_]*)$/);
          if (natRefM) {
            const natSym = natRefM[1];
            const natInfo = nativeEntries.get(natSym);
            if (natInfo && natInfo.kind === 'fn') {
              const synthParams = natInfo.arity < 0
                ? [{ name: 'args', isRest: true, defaultValue: null }]
                : Array.from({ length: natInfo.arity }, (_, idx) => ({
                    name: `arg${idx + 1}`,
                    isRest: false,
                    defaultValue: null,
                  }));
              functions.push({
                name,
                params: synthParams,
                arity: natInfo.arity,
                kind: 'native-reexport',
                source: { file: initFile.relPath, line: i + 1 },
                cSource: natInfo.source,
              });
              continue;
            }
            if (natInfo && natInfo.kind === 'val' && /^[A-Z0-9_]+$/.test(name)) {
              constants.push({
                name,
                valuePreview: rhs,
                source: { file: initFile.relPath, line: i + 1 },
                cSource: natInfo.source,
              });
              continue;
            }
            if (natInfo && natInfo.kind === 'val') {
              classes.push({
                name,
                superclass: 'Exception',
                fields: [],
                methods: [],
                isNativeValue: true,
                source: { file: initFile.relPath, line: i + 1 },
                cSource: natInfo.source,
              });
              continue;
            }
          }

          // Re-export of another Zera function in same file (e.g. `let input = readLine`)
          const localFn = functions.find((f) => f.name === rhs);
          if (localFn) {
            functions.push({
              name,
              params: localFn.params,
              kind: 'zera-alias',
              aliasOf: rhs,
              source: { file: initFile.relPath, line: i + 1 },
              cSource: localFn.cSource,
            });
            continue;
          }

          // Numeric/string constant (e.g. PI, E, TAU)
          constants.push({
            name,
            valuePreview: rhs,
            source: { file: initFile.relPath, line: i + 1 },
            cSource: null,
          });
        }
      } else {
        // Inside activeClass
        if (blockDepth === 1) {
          if (stripped === 'end') {
            activeClass = null;
            blockDepth = 0;
            continue;
          }
          const fieldM = stripped.match(/^(public|protected|private)\s+([A-Za-z_][A-Za-z0-9_]*)/);
          if (fieldM) {
            activeClass.fields.push({
              name: fieldM[2],
              visibility: fieldM[1],
              source: { file: initFile.relPath, line: i + 1 },
            });
            continue;
          }
          const methM = stripped.match(/^(?:(public|protected|private)\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*\(([^)]*)\)\s*:/);
          if (methM) {
            const visibility = methM[1] || 'public';
            const mName = methM[2];
            const mParams = parseParamList(methM[3]);
            const singleLine = /\bend\b\s*$/.test(stripped);
            if (!mName.startsWith('_')) {
              activeClass.methods.push({
                name: mName,
                visibility,
                params: mParams,
                source: { file: initFile.relPath, line: i + 1 },
              });
            }
            if (!singleLine) blockDepth++;
            continue;
          }
        } else {
          // Track nested block openers/closers inside method body
          const opensBlock =
            /^(if|while|for|try|match|do)\b.*:/.test(stripped) ||
            /\bfn\s*\([^)]*\)\s*:/.test(stripped);
          const inlineEnd = /\bend\b/.test(stripped);
          if (opensBlock && !inlineEnd) {
            blockDepth++;
          } else if (stripped === 'end') {
            blockDepth--;
          }
        }
      }
    }

    modules.push({
      name: modName,
      headerDesc,
      initFile: initFile.relPath,
      cFile: cFile ? cFile.relPath : null,
      functions,
      constants,
      classes,
    });
  }

  return modules;
}

export function extractRepositoryApi(repoRoot) {
  const header = extractVersionAndHeaderApi(repoRoot);
  const scanner = extractKeywordsAndTokens(repoRoot);
  const internals = extractParserAndAst(repoRoot);
  const { builtins, exceptions } = extractBuiltinsAndExceptions(repoRoot);
  const methods = extractNativeMethods(repoRoot);
  const stdlib = extractStdlib(repoRoot);

  return {
    meta: {
      repoUrl: GITHUB_REPO_URL,
      blobBase: GITHUB_BLOB_BASE,
      orgRepos: ORG_REPOS,
      version: header.version,
      major: header.major,
      minor: header.minor,
      patch: header.patch,
      apiVersion: header.apiVersion,
      generatedAt: new Date().toISOString(),
    },
    keywords: scanner.keywords,
    tokens: scanner.tokens,
    internals: {
      ...internals,
      errorKinds: header.errorKinds,
      cApiFunctions: header.cApiFunctions,
    },
    builtins,
    exceptions,
    methods,
    stdlib,
  };
}
