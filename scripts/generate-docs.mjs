import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import ts from 'typescript';
import { extractRepositoryApi, extractRepositoryPackages, resolvePackagesRepoRoot, resolveZeraRepoRoot } from './source-extractor.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const repoRoot = resolveZeraRepoRoot(websiteRoot);

const genDir = path.join(websiteRoot, 'src', 'generated');
fs.mkdirSync(genDir, { recursive: true });
const outPath = path.join(genDir, 'zera-api.generated.json');

let api;
if (repoRoot) {
  const extracted = extractRepositoryApi(repoRoot);
  // The generated file is bundled into the public site. Keep verification-only
  // provenance out of it; docs:check still validates the private source refs.
  const stripPrivateProvenance = (value) => {
    if (Array.isArray(value)) return value.map(stripPrivateProvenance);
    if (!value || typeof value !== 'object') return value;
    return Object.fromEntries(
      Object.entries(value)
        .filter(([key]) => !['source', 'implSource', 'cSource', 'blobBase', 'repoUrl', 'initFile', 'cFile'].includes(key))
        .map(([key, child]) => [key, stripPrivateProvenance(child)])
    );
  };
  api = stripPrivateProvenance(extracted);
  if (api.meta?.orgRepos) delete api.meta.orgRepos.language;
  if (api.internals) {
    delete api.internals.sources;
    delete api.internals.exprNodes;
    delete api.internals.stmtNodes;
    delete api.internals.opcodes;
    delete api.internals.errorKinds;
  }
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

const releasesOutPath = path.join(genDir, 'zera-releases.generated.json');
const RELEASES_REPO_URL = 'https://github.com/zera-language/zera';
const RELEASES_API_URL = 'https://api.github.com/repos/zera-language/zera/releases?per_page=20';
let releasesData = fs.existsSync(releasesOutPath)
  ? JSON.parse(fs.readFileSync(releasesOutPath, 'utf8'))
  : { repoUrl: RELEASES_REPO_URL, apiUrl: RELEASES_API_URL, generatedAt: new Date().toISOString(), releases: [] };

try {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 5000);
  const res = await fetch(RELEASES_API_URL, {
    signal: controller.signal,
    headers: { Accept: 'application/vnd.github+json', 'User-Agent': 'zera-website-docs-generator' },
  });
  clearTimeout(timer);
  if (res.ok) {
    const rawReleases = await res.json();
    if (Array.isArray(rawReleases)) {
      releasesData = {
        repoUrl: RELEASES_REPO_URL,
        apiUrl: RELEASES_API_URL,
        generatedAt: new Date().toISOString(),
        releases: rawReleases
          .filter((r) => !r.draft)
          .map((r) => ({
            tagName: r.tag_name || '',
            name: r.name || r.tag_name || '',
            publishedAt: r.published_at || r.created_at || '',
            prerelease: Boolean(r.prerelease),
            htmlUrl: r.html_url || `${RELEASES_REPO_URL}/releases`,
            body: r.body || '',
            assets: Array.isArray(r.assets)
              ? r.assets.map((a) => ({
                  name: a.name || '',
                  size: Number(a.size || 0),
                  downloadCount: Number(a.download_count || 0),
                  downloadUrl: a.browser_download_url || '',
                  contentType: a.content_type || 'application/octet-stream',
                }))
              : [],
          })),
      };
      fs.writeFileSync(releasesOutPath, JSON.stringify(releasesData, null, 2) + '\n');
    }
  }
} catch {
  console.warn('[docs:generate] GitHub Releases fetch skipped; using cached src/generated/zera-releases.generated.json.');
}
if (!fs.existsSync(releasesOutPath)) {
  fs.writeFileSync(releasesOutPath, JSON.stringify(releasesData, null, 2) + '\n');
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
  '/docs/intro/editors',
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
  '/docs/guide/structs',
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
  '/download',
  '/releases',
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
  `User-agent: *\nAllow: /\n\nSitemap: ${baseUrl}/sitemap.xml\n# LLM index: ${baseUrl}/llms.txt\n# Full docs: ${baseUrl}/llms-full.txt\n`
);
fs.writeFileSync(path.join(genDir, 'routes.generated.json'), JSON.stringify(staticRoutes, null, 2) + '\n');

// Load manual sections & API docs to emit llms.txt and llms-full.txt for AI crawlers & search engines
const apiDocsDir = path.join(websiteRoot, 'src', 'data', 'api');
const kwDocs = JSON.parse(fs.readFileSync(path.join(apiDocsDir, 'keywords.json'), 'utf8'));
const builtinDocs = JSON.parse(fs.readFileSync(path.join(apiDocsDir, 'builtins.json'), 'utf8'));
const methodDocs = JSON.parse(fs.readFileSync(path.join(apiDocsDir, 'methods.json'), 'utf8'));
const stdlibDocs = JSON.parse(fs.readFileSync(path.join(apiDocsDir, 'stdlib.json'), 'utf8'));

const docPages = [];
for (const file of ['sectionsIntro.ts', 'sectionsGuide.ts', 'sectionsReference.ts', 'sectionsBuiltins.ts', 'sectionsEmbedding.ts']) {
  const src = fs.readFileSync(path.join(websiteRoot, 'src', 'docs', file), 'utf8');
  const transpiled = ts.transpileModule(src, {
    compilerOptions: { module: ts.ModuleKind.ESNext, target: ts.ScriptTarget.ES2022 },
  }).outputText;
  const mod = await import(`data:text/javascript;base64,${Buffer.from(transpiled, 'utf8').toString('base64')}`);
  for (const val of Object.values(mod)) {
    if (Array.isArray(val)) docPages.push(...val);
  }
}

const sanitizePublicText = (value) => value
  .replace(/https?:\/\/github\.com\/zera-language\/zera(?:\.git)?/gi, 'the official Zera distribution')
  .replace(/(?:src\/)?(?:compiler|vm|core|debug)\/[A-Za-z0-9_./-]*/g, 'language implementation details')
  .replace(/include\/zera\.h/g, 'the public embedding header')
  .replace(/tests\/(?:embedding|internal)\/[A-Za-z0-9_./-]+/g, 'integration tests')
  .replace(/zera_(?:scanner|parser|compiler|vm|value|memory|builtins|methods|module|eventLoop|error)\.[A-Za-z0-9_]+/g, 'the language implementation');

const llmsIndex = [
  `# Zera Programming Language (v${api.meta.version})`,
  '',
  '> Zera programming language (proprietary core binaries until stable with open-source planned; open-source packages and editor extensions), featuring a public C ABI for embedding and native plugins, UTF-8, arbitrary-precision BigInt, OOP visibility controls, async/await Event Loop, 12-module standard library, and WebAssembly Playground support.',
  '',
  `- Full Markdown documentation: [llms-full.txt](${baseUrl}/llms-full.txt)`,
  `- Interactive WebAssembly Playground: ${baseUrl}/playground`,
  `- Download & Official Releases: ${baseUrl}/download (${RELEASES_REPO_URL}/releases)`,
  `- Packages Registry (zpm): ${baseUrl}/packages`,
  '',
  '## Language Documentation',
  ...docPages.map((p) => `- [${p.title}](${baseUrl}/docs/${p.slug}): ${p.summary}`),
  '',
  '## Standard Library Modules',
  ...api.stdlib.map((m) => `- [import ${m.name}](${baseUrl}/stdlib/${m.name}): ${stdlibDocs[m.name]?.summary || m.headerDesc}`),
  '',
].join('\n');
fs.writeFileSync(path.join(websiteRoot, 'public', 'llms.txt'), sanitizePublicText(llmsIndex));

const fullLines = [
  `# Zera Programming Language — Complete Documentation (v${api.meta.version})`,
  '',
  `Website: ${baseUrl}`,
  '',
];

for (const page of docPages) {
  fullLines.push(`## ${page.title} (${baseUrl}/docs/${page.slug})`, '', page.summary, '');
  for (const sec of page.sections || []) {
    fullLines.push(`### ${sec.title}`, '');
    for (const blk of sec.blocks || []) {
      if (blk.type === 'p') {
        fullLines.push(blk.text, '');
      } else if (blk.type === 'callout') {
        fullLines.push(`> **${blk.title || 'Note'}:** ${blk.text}`, '');
      } else if (blk.type === 'list') {
        blk.items.forEach((it, idx) => fullLines.push(blk.ordered ? `${idx + 1}. ${it}` : `- ${it}`));
        fullLines.push('');
      } else if (blk.type === 'table') {
        fullLines.push(`| ${blk.headers.join(' | ')} |`);
        fullLines.push(`| ${blk.headers.map(() => '---').join(' | ')} |`);
        for (const r of blk.rows) fullLines.push(`| ${r.join(' | ')} |`);
        fullLines.push('');
      } else if (blk.type === 'code') {
        fullLines.push('```' + (blk.language || 'zera'), blk.code, '```', '');
      }
    }
  }
}

fullLines.push('## Keywords Reference', '');
for (const k of api.keywords) {
  const d = kwDocs[k.keyword] || {};
  fullLines.push(`- \`${k.keyword}\` (${d.category || 'Keyword'}): \`${d.syntax || k.keyword}\` — ${d.description || ''}`);
}
fullLines.push('', '## Built-in Functions', '');
for (const b of api.builtins) {
  const d = builtinDocs.builtins?.[b.name] || {};
  const sig = (d.params || []).map((p) => (p.rest ? `...${p.name}` : p.default ? `${p.name} = ${p.default}` : p.name)).join(', ');
  fullLines.push(`- \`${b.name}(${sig})\` -> \`${d.returnType || 'Any'}\`: ${d.description || ''}`);
}
fullLines.push('', '## Built-in Exceptions', '');
for (const e of api.exceptions) {
  const d = builtinDocs.exceptions?.[e.name] || {};
  fullLines.push(`- \`${e.name}\`${e.parent ? ` (of ${e.parent})` : ''}: ${d.description || ''}`);
}
fullLines.push('', '## Standard Library Reference', '');
for (const mod of api.stdlib) {
  const dMod = stdlibDocs[mod.name] || {};
  fullLines.push(`### Module \`${mod.name}\` (${baseUrl}/stdlib/${mod.name})`, '', dMod.summary || mod.headerDesc, '');
  for (const c of mod.constants) {
    const dc = dMod.constants?.[c.name] || {};
    fullLines.push(`- \`${mod.name}.${c.name}\`: ${dc.description || c.valuePreview}`);
  }
  for (const fn of mod.functions) {
    const df = dMod.functions?.[fn.name] || {};
    const sig = (df.params || fn.params || []).map((p) => (p.rest || p.isRest ? `...${p.name}` : (p.default ?? p.defaultValue) ? `${p.name} = ${p.default ?? p.defaultValue}` : p.name)).join(', ');
    fullLines.push(`- \`${mod.name}.${fn.name}(${sig})\` -> \`${df.returnType || 'Any'}\`: ${df.description || ''}`);
  }
  for (const cls of mod.classes) {
    const dc = dMod.classes?.[cls.name] || {};
    fullLines.push(`- \`class ${mod.name}.${cls.name}\`: ${dc.description || ''}`);
    for (const m of cls.methods) {
      const dm = dc.methods?.[m.name] || {};
      const sig = (dm.params || m.params || []).map((p) => p.name).join(', ');
      fullLines.push(`  - \`.${m.name}(${sig})\`: ${dm.description || ''}`);
    }
  }
  fullLines.push('');
}
fullLines.push('## Native Collection Methods', '');
for (const [typeName, table] of Object.entries(methodDocs)) {
  fullLines.push(`### ${typeName} Methods`, '');
  for (const [mName, dm] of Object.entries(table)) {
    const sig = (dm.params || []).map((p) => (p.rest ? `...${p.name}` : p.default ? `${p.name} = ${p.default}` : p.name)).join(', ');
    fullLines.push(`- \`${typeName}.${mName}(${sig})\` -> \`${dm.returnType || 'Any'}\`: ${dm.description || ''}`);
  }
  fullLines.push('');
}
fullLines.push('## Public C Embedding API', '');
for (const fn of api.internals.cApiFunctions || []) {
  fullLines.push(`- \`${fn.signature}\``);
}
fullLines.push('');
fs.writeFileSync(path.join(websiteRoot, 'public', 'llms-full.txt'), sanitizePublicText(fullLines.join('\n')));

console.log(
  `[docs:generate] Zera ${api.meta.version} | ${api.keywords.length} keywords | ` +
    `${api.builtins.length} builtins | ${api.exceptions.length} exceptions | ` +
    `${api.stdlib.length} stdlib modules -> src/generated/zera-api.generated.json`
);
