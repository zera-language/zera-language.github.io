import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { extractRepositoryApi, extractRepositoryPackages, resolvePackagesRepoRoot, resolveZeraRepoRoot } from './source-extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = resolveZeraRepoRoot(websiteRoot);

const genDir = path.join(websiteRoot, 'src', 'generated');
fs.mkdirSync(genDir, { recursive: true });
const outPath = path.join(genDir, 'zera-api.generated.json');

let api;
if (repoRoot) {
  api = extractRepositoryApi(repoRoot);
  fs.writeFileSync(outPath, JSON.stringify(api, null, 2) + '\n');
} else if (fs.existsSync(outPath)) {
  api = JSON.parse(fs.readFileSync(outPath, 'utf8'));
  console.warn('[docs:generate] Zera source repo not found; keeping existing src/generated/zera-api.generated.json.');
} else {
  console.error('[docs:generate] ERROR: Zera source repo not found. Set ZERA_REPO_DIR or place zera/ next to zera-website/.');
  process.exit(1);
}

const pkgOutPath = path.join(genDir, 'zera-packages.generated.json');
const packagesRoot = resolvePackagesRepoRoot(websiteRoot);
let pkgData;
if (packagesRoot) {
  pkgData = extractRepositoryPackages(packagesRoot);
  fs.writeFileSync(pkgOutPath, JSON.stringify(pkgData, null, 2) + '\n');
} else if (fs.existsSync(pkgOutPath)) {
  pkgData = JSON.parse(fs.readFileSync(pkgOutPath, 'utf8'));
  console.warn('[docs:generate] Zera packages repo not found; keeping existing src/generated/zera-packages.generated.json.');
} else {
  pkgData = { repoUrl: 'https://github.com/zera-language/packages', generatedAt: new Date().toISOString(), packages: [] };
  fs.writeFileSync(pkgOutPath, JSON.stringify(pkgData, null, 2) + '\n');
}

// Also generate public/sitemap.xml & robots.txt aligned with site URL
const rawSiteUrl = (process.env.SITE_URL || 'https://zera-language.github.io').replace(/\/+$/, '');
const baseUrl = rawSiteUrl;
const staticRoutes = [
  '/',
  '/docs',
  '/docs/intro/what-is-zera',
  '/docs/intro/design-philosophy',
  '/docs/intro/language-goals',
  '/docs/intro/architecture',
  '/docs/intro/installation',
  '/docs/intro/first-program',
  '/docs/intro/running-programs',
  '/docs/intro/project-structure',
  '/docs/intro/grammar',
  '/docs/intro/keywords',
  '/docs/intro/operators-precedence',
  '/docs/guide/variables',
  '/docs/guide/constants',
  '/docs/guide/data-types',
  '/docs/guide/numbers',
  '/docs/guide/strings',
  '/docs/guide/booleans',
  '/docs/guide/operators',
  '/docs/guide/expressions',
  '/docs/guide/statements',
  '/docs/guide/conditions',
  '/docs/guide/loops',
  '/docs/guide/functions',
  '/docs/guide/parameters',
  '/docs/guide/return-values',
  '/docs/guide/closures',
  '/docs/guide/classes',
  '/docs/guide/objects',
  '/docs/guide/methods',
  '/docs/guide/inheritance',
  '/docs/guide/async-event-loop',
  '/docs/guide/modules',
  '/docs/guide/imports',
  '/docs/guide/error-handling',
  '/docs/guide/scope-and-lifetime',
  '/docs/reference/types',
  '/docs/reference/syntax-rules',
  '/docs/reference/runtime-semantics',
  '/docs/builtins/overview',
  '/docs/builtins/global-functions',
  '/docs/builtins/exceptions',
  '/docs/builtins/array-methods',
  '/docs/builtins/map-methods',
  '/docs/builtins/string-methods',
  '/docs/builtins/range-methods',
  '/docs/embedding/setup-and-toolchain',
  '/docs/embedding/vm-and-execution',
  '/docs/embedding/values-and-collections',
  '/docs/embedding/modules-gc-and-errors',
  '/docs/embedding/dynamic-libraries',
  '/docs/embedding/native-plugins-and-packages',
  '/docs/embedding/c-api-reference',
  '/stdlib',
  ...api.stdlib.map((m) => `/stdlib/${m.name}`),
  '/playground',
  '/packages',
  '/packages/all',
  ...(pkgData.packages || []).map((p) => `/packages/${p.name}`),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${staticRoutes.map((r) => `  <url><loc>${baseUrl}${r}</loc></url>`).join('\n')}
</urlset>
`;
fs.mkdirSync(path.join(websiteRoot, 'public'), { recursive: true });
fs.writeFileSync(path.join(websiteRoot, 'public', 'sitemap.xml'), sitemapXml);
fs.writeFileSync(
  path.join(websiteRoot, 'public', 'robots.txt'),
  `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n`
);

console.log(
  `[docs:generate] Zera ${api.meta.version} | ${api.keywords.length} keywords | ` +
    `${api.builtins.length} builtins | ${api.exceptions.length} exceptions | ` +
    `${api.stdlib.length} stdlib modules -> src/generated/zera-api.generated.json`
);
