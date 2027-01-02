import { findDocPage } from '../docs/registry';
import { docStdlib, extractedPackages, extractedStdlib } from './apiData';

export interface RouteSeoMeta {
  title: string;
  description: string;
  canonicalPath: string;
}

const DEFAULT_TITLE = 'Zera Programming Language';
const DEFAULT_DESC =
  'Learn Zera with clear language guides, practical examples, a searchable API reference, a focused standard library, and an interactive browser Playground.';

export function getRouteSeoMeta(pathname: string): RouteSeoMeta {
  const clean = pathname === '/' ? '/' : pathname.replace(/\/+$/, '');

  if (clean === '/' || clean === '') {
    return {
      title: DEFAULT_TITLE,
      description: DEFAULT_DESC,
      canonicalPath: '/',
    };
  }

  if (clean === '/docs') {
    const first = findDocPage('intro/what-is-zera');
    return {
      title: first ? `${first.title} — Zera Docs` : 'Documentation — Zera',
      description: first?.summary || DEFAULT_DESC,
      canonicalPath: '/docs/intro/what-is-zera',
    };
  }

  if (clean.startsWith('/docs/')) {
    const slug = clean.slice('/docs/'.length);
    const page = findDocPage(slug);
    if (page) {
      return {
        title: `${page.title} — Zera Docs`,
        description: page.summary,
        canonicalPath: `/docs/${page.slug}`,
      };
    }
  }

  if (clean === '/stdlib' || clean.startsWith('/stdlib/')) {
    const modName = clean.startsWith('/stdlib/') ? clean.slice('/stdlib/'.length) : extractedStdlib[0]?.name;
    const mod = extractedStdlib.find((m) => m.name === modName) || extractedStdlib[0];
    if (mod) {
      const docMod = docStdlib[mod.name];
      return {
        title: `import ${mod.name} — Zera Standard Library`,
        description: docMod?.summary || mod.headerDesc || DEFAULT_DESC,
        canonicalPath: clean === '/stdlib' ? '/stdlib' : `/stdlib/${mod.name}`,
      };
    }
  }

  if (clean === '/packages' || clean === '/packages/all' || clean.startsWith('/packages/')) {
    if (clean === '/packages' || clean === '/packages/all') {
      return {
        title: 'Packages (zpm) — Zera Programming Language',
        description: 'Official Zera packages and C/Zera extensions managed via zpm.',
        canonicalPath: clean,
      };
    }
    const pkgName = clean.slice('/packages/'.length);
    const pkg = extractedPackages.find((p) => p.name === pkgName);
    if (pkg) {
      return {
        title: `${pkg.name} v${pkg.version} — Zera Package`,
        description: pkg.description || `Zera package ${pkg.name} documentation and API reference.`,
        canonicalPath: `/packages/${pkg.name}`,
      };
    }
  }

  if (clean === '/playground') {
    return {
      title: 'WebAssembly Playground — Zera Programming Language',
      description: 'Run Zera code interactively in your browser powered by the WebAssembly Zera VM.',
      canonicalPath: '/playground',
    };
  }

  if (clean === '/download' || clean === '/releases') {
    return {
      title: 'Download Zera — Official Releases',
      description: 'Download official Zera binary releases, installers, portable archives, and SHA-256 checksums for Windows, Linux, and macOS.',
      canonicalPath: '/download',
    };
  }

  return {
    title: DEFAULT_TITLE,
    description: DEFAULT_DESC,
    canonicalPath: clean,
  };
}
