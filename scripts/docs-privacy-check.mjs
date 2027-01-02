import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const publicFiles = [
  path.join(root, 'public', 'llms.txt'),
  path.join(root, 'public', 'llms-full.txt'),
  path.join(root, 'src', 'generated', 'zera-api.generated.json'),
];
const forbidden = [
  /github\.com\/zera-language\/core(?:\.git)?(?=["'\s]|$)/i,
  /(?:^|[\\/])src\/(?:compiler|vm|core|debug)(?:[\\/]|$)/i,
  /include[\\/]zera\.h/i,
  /(?:^|[\\/])tests[\\/](?:embedding|internal)(?:[\\/]|$)/i,
  /"(?:source|implSource|cSource|blobBase)"\s*:/i,
];

const failures = [];
for (const file of publicFiles) {
  if (!fs.existsSync(file)) {
    failures.push(`missing public artifact: ${path.relative(root, file)}`);
    continue;
  }
  const text = fs.readFileSync(file, 'utf8');
  for (const pattern of forbidden) {
    if (pattern.test(text)) failures.push(`${path.relative(root, file)} matches ${pattern}`);
  }
}

if (failures.length) {
  console.error('[docs:privacy] FAILED');
  failures.forEach((failure) => console.error(`  ${failure}`));
  process.exit(1);
}

console.log('[docs:privacy] OK — public artifacts contain no private source provenance.');
