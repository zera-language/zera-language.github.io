import { introPages } from './sectionsIntro';
import { guidePages } from './sectionsGuide';
import { builtinsPages } from './sectionsBuiltins';
import { referencePages } from './sectionsReference';
import { embeddingPages } from './sectionsEmbedding';
import type { DocCategoryKey, DocPage } from './types';

export const DOC_CATEGORIES: { key: DocCategoryKey; pages: DocPage[] }[] = [
  { key: 'intro', pages: introPages },
  { key: 'guide', pages: guidePages },
  { key: 'reference', pages: referencePages },
  { key: 'builtins', pages: builtinsPages },
  { key: 'embedding', pages: embeddingPages },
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
