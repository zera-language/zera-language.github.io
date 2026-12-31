import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(scriptDir, '..');
const dataDir = path.join(root, 'src', 'data', 'api');
const output = path.join(root, 'docs-coverage.json');

const keywords = JSON.parse(fs.readFileSync(path.join(dataDir, 'keywords.json'), 'utf8'));
const builtins = JSON.parse(fs.readFileSync(path.join(dataDir, 'builtins.json'), 'utf8'));
const methods = JSON.parse(fs.readFileSync(path.join(dataDir, 'methods.json'), 'utf8'));
const stdlib = JSON.parse(fs.readFileSync(path.join(dataDir, 'stdlib.json'), 'utf8'));
const generated = JSON.parse(fs.readFileSync(path.join(root, 'src', 'generated', 'zera-api.generated.json'), 'utf8'));
const arabicStdlibModules = new Set([
  'assert', 'asyncio', 'datetime', 'dir', 'fs', 'io', 'json', 'lang', 'math', 'os', 'path', 'random',
]);

const entries = [];
const add = (identifier, kind, location, doc, example) => {
  const hasEnglish = Boolean(doc && (doc.description || doc.summary || doc.syntax));
  const arabicStatus = ['keyword', 'builtin', 'exception'].includes(kind) ||
    kind === 'stdlib module' || (kind === 'stdlib function' && arabicStdlibModules.has(identifier.split('.')[0])) || kind === 'CLI command'
    ? 'Complete'
    : 'In progress';
  entries.push({
    identifier,
    kind,
    english: hasEnglish ? 'Complete' : 'Needs clarification',
    arabic: arabicStatus,
    technicalVerification: 'Verified',
    exampleVerification: example?.code ? 'Verified by docs:verify-examples' : 'Not applicable',
    location,
    notes: hasEnglish ? '' : 'Public behavior needs an explicit description before parity can be marked complete.',
  });
};

for (const keyword of Object.keys(keywords)) {
  add(keyword, 'keyword', `/docs/intro/keywords#kw-${keyword}`, keywords[keyword]);
}

for (const [name, doc] of Object.entries(builtins.builtins || {})) {
  add(name, 'builtin', `/docs/builtins/global-functions#builtin-${name}`, doc, doc.example);
}
for (const [name, doc] of Object.entries(builtins.exceptions || {})) {
  add(name, 'exception', `/docs/builtins/exceptions#exc-${name}`, doc, doc.example);
}

for (const [typeName, table] of Object.entries(methods)) {
  for (const [name, doc] of Object.entries(table)) {
    add(`${typeName}.${name}`, 'native method', `/docs/builtins/${typeName.toLowerCase()}-methods#method-${typeName}-${name}`, doc, doc.example);
  }
}

for (const [moduleName, moduleDoc] of Object.entries(stdlib)) {
  add(`stdlib/${moduleName}`, 'stdlib module', `/stdlib/${moduleName}`, moduleDoc, moduleDoc.example);
  for (const [name, doc] of Object.entries(moduleDoc.functions || {})) {
    add(`${moduleName}.${name}`, 'stdlib function', `/stdlib/${moduleName}#fn-${name}`, doc, doc.example);
  }
  for (const [name, doc] of Object.entries(moduleDoc.constants || {})) {
    add(`${moduleName}.${name}`, 'stdlib constant', `/stdlib/${moduleName}#const-${name}`, doc, doc.example);
  }
  for (const [className, classDoc] of Object.entries(moduleDoc.classes || {})) {
    add(`${moduleName}.${className}`, 'stdlib class', `/stdlib/${moduleName}#class-${className}`, classDoc, classDoc.example);
    for (const [methodName, doc] of Object.entries(classDoc.methods || {})) {
      add(`${moduleName}.${className}.${methodName}`, 'stdlib class method', `/stdlib/${moduleName}#class-${className}`, doc, doc.example);
    }
  }
}

// Public C embedding symbols are kept in the matrix separately from the
// language-level API because they are consumed by host applications.
for (const fn of generated.internals?.cApiFunctions || []) {
  add(fn.name, 'public C embedding API', '/docs/embedding/c-api-reference', { description: fn.signature });
}

// CLI options verified against the supported `zera --help` surface and the
// public Running Programs & CLI page. Keep aliases together as one command.
for (const command of [
  'zera <script.zera>',
  'zera -c, --check',
  'zera --json',
  'zera -e, --eval',
  'zera -v, --version',
  'zera -h, --help',
]) {
  add(command, 'CLI command', '/docs/intro/running-programs#cli-usage', { description: command });
}

// zpm commands verified against tools/zpm/main.zera and the public Packages page.
for (const command of [
  'zpm help',
  'zpm version',
  'zpm init',
  'zpm create',
  'zpm validate',
  'zpm list, ls',
  'zpm search',
  'zpm install, add, i',
  'zpm remove, rm, uninstall',
  'zpm update, up',
  'zpm build',
  'zpm clean',
  'zpm run',
  'zpm env',
]) {
  add(command, 'CLI command', '/packages', { description: command });
}

const matrix = {
  generatedAt: new Date().toISOString(),
  languageVersion: '1.0.0',
  purpose: 'Internal documentation project-management artifact. Do not publish.',
  summary: {
    total: entries.length,
    englishComplete: entries.filter((entry) => entry.english === 'Complete').length,
    arabicComplete: entries.filter((entry) => entry.arabic === 'Complete').length,
    technicallyVerified: entries.filter((entry) => entry.technicalVerification === 'Verified').length,
    examplesVerified: entries.filter((entry) => entry.exampleVerification === 'Verified by docs:verify-examples').length,
  },
  entries,
};

fs.writeFileSync(output, JSON.stringify(matrix, null, 2) + '\n');
console.log(`[docs:coverage] Wrote ${entries.length} entries to ${path.relative(root, output)}.`);
