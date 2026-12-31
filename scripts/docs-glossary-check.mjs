import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const glossaryPath = path.join(root, 'docs-glossary.json');
const glossary = JSON.parse(fs.readFileSync(glossaryPath, 'utf8'));
const required = ['Compiler', 'Runtime', 'Virtual Machine', 'Token', 'Parser', 'String', 'Closure', 'Exception Handling', 'Asynchronous Programming', 'Module', 'Method', 'Scope'];
const terms = glossary.terms || [];
const english = new Set(terms.map((term) => term.english));
const arabic = new Set();
const errors = [];

for (const name of required) if (!english.has(name)) errors.push(`missing required term: ${name}`);
for (const term of terms) {
  if (!term.english || !term.arabic || !term.definition) errors.push(`incomplete entry: ${term.english || '(unnamed)'}`);
  if (arabic.has(term.arabic)) errors.push(`duplicate Arabic wording: ${term.arabic}`);
  arabic.add(term.arabic);
}

if (errors.length) {
  console.error('[docs:glossary] FAILED');
  errors.forEach((error) => console.error(`  ${error}`));
  process.exit(1);
}
console.log(`[docs:glossary] OK — ${terms.length} bilingual terms with unique approved wording.`);
