import { introPages } from './sectionsIntro';
import { guidePages } from './sectionsGuide';
import { builtinsPages } from './sectionsBuiltins';
import { referencePages } from './sectionsReference';
import { embeddingPages } from './sectionsEmbedding';
import type { DocCategoryKey, DocPage } from './types';

// Source provenance is useful to maintainers during verification, but it is
// never part of the public documentation model or client-side page data.
const sanitizePublicText = (value: string): string => value
  .replace(/https?:\/\/github\.com\/zera-language\/zera(?:\.git)?/gi, 'the official Zera distribution')
  .replace(/(?:src\/)?(?:compiler|vm|core|debug)\/[A-Za-z0-9_./-]*/g, 'language implementation details')
  .replace(/include\/zera\.h/g, 'the public embedding header')
  .replace(/tests\/(?:embedding|internal)\/[A-Za-z0-9_./-]+/g, 'integration tests')
  .replace(/zera_(?:scanner|parser|compiler|vm|value|memory|builtins|methods|module|eventLoop|error)\.[A-Za-z0-9_]+/g, 'the language implementation');

const publicPages = (pages: DocPage[]): DocPage[] =>
  pages.map(({ sources: _sources, ...page }) => ({
    ...page,
    title: sanitizePublicText(page.title),
    summary: sanitizePublicText(page.summary),
    sections: page.sections.map((section) => ({
      ...section,
      title: sanitizePublicText(section.title),
      blocks: section.blocks.map((block) => {
        if (block.type === 'p' || block.type === 'callout') return { ...block, text: sanitizePublicText(block.text) };
        if (block.type === 'list') return { ...block, items: block.items.map(sanitizePublicText) };
        if (block.type === 'table') return { ...block, headers: block.headers.map(sanitizePublicText), rows: block.rows.map((row) => row.map(sanitizePublicText)) };
        if (block.type === 'code') return { ...block, code: sanitizePublicText(block.code) };
        return block;
      }),
    })),
  }));

export const DOC_CATEGORIES: { key: DocCategoryKey; pages: DocPage[] }[] = [
  { key: 'intro', pages: publicPages(introPages) },
  { key: 'guide', pages: publicPages(guidePages) },
  { key: 'reference', pages: publicPages(referencePages) },
  { key: 'builtins', pages: publicPages(builtinsPages) },
  { key: 'embedding', pages: publicPages(embeddingPages) },
];

export const ALL_DOC_PAGES: DocPage[] = DOC_CATEGORIES.flatMap((c) => c.pages);

export function findDocPage(slug: string): DocPage | undefined {
  return ALL_DOC_PAGES.find((p) => p.slug === slug);
}

export function getAdjacentPages(slug: string): { prev?: DocPage; next?: DocPage } {
  const idx = ALL_DOC_PAGES.findIndex((p) => p.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? ALL_DOC_PAGES[idx - 1] : undefined,
    next: idx + 1 < ALL_DOC_PAGES.length ? ALL_DOC_PAGES[idx + 1] : undefined,
  };
}
