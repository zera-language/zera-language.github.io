import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const websiteRoot = path.resolve(__dirname, '..');
const distDir = path.join(websiteRoot, 'dist');
const ssrDir = path.join(websiteRoot, 'dist-ssr');
const templatePath = path.join(distDir, 'index.html');
const routesPath = path.join(websiteRoot, 'src', 'generated', 'routes.generated.json');

function escapeHtmlAttr(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/"/g, '&quot;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function escapeHtmlText(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

if (!fs.existsSync(templatePath)) {
  console.error('[prerender] ERROR: dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const ssrEntryPath = path.join(ssrDir, 'entry-server.js');
if (!fs.existsSync(ssrEntryPath)) {
  console.error('[prerender] ERROR: dist-ssr/entry-server.js not found.');
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');
const routes = JSON.parse(fs.readFileSync(routesPath, 'utf8'));
const { renderRoute } = await import(pathToFileURL(ssrEntryPath).href);
const siteUrl = (process.env.SITE_URL || 'https://zera-language.github.io').replace(/\/+$/, '');

let renderedCount = 0;

for (const routePath of routes) {
  const { html, meta } = renderRoute(routePath);
  const canonicalUrl = `${siteUrl}${meta.canonicalPath === '/' ? '/' : meta.canonicalPath}`;

  let pageHtml = template.replace('<div id="root"></div>', `<div id="root">${html}</div>`);
  pageHtml = pageHtml.replace(/<title>[\s\S]*?<\/title>/, `<title>${escapeHtmlText(meta.title)}</title>`);
  pageHtml = pageHtml.replace(
    /<meta\s+name="description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta name="description" content="${escapeHtmlAttr(meta.description)}" />`
  );
  pageHtml = pageHtml.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"\s*\/>/,
    `<link rel="canonical" href="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:title" content="${escapeHtmlAttr(meta.title)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/>/,
    `<meta property="og:url" content="${escapeHtmlAttr(canonicalUrl)}" />`
  );
  pageHtml = pageHtml.replace(
    /<meta\s+property="og:description"\s+content="[\s\S]*?"\s*\/>/,
    `<meta property="og:description" content="${escapeHtmlAttr(meta.description)}" />`
  );

  if (routePath === '/') {
    fs.writeFileSync(path.join(distDir, 'index.html'), pageHtml);
  } else {
    const cleanRel = routePath.replace(/^\/+/, '');
    const outDir = path.join(distDir, cleanRel);
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), pageHtml);
  }
  renderedCount++;
}

fs.rmSync(ssrDir, { recursive: true, force: true });
console.log(`[prerender] Pre-rendered ${renderedCount} static HTML routes into dist/.`);
