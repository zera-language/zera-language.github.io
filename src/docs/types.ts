import type { SourceRef } from '../lib/apiData';

export type DocCategoryKey =
  | 'intro'
  | 'guide'
  | 'reference'
  | 'builtins'
  | 'embedding';

export interface DocTableBlock {
  type: 'table';
  headers: string[];
  rows: string[][];
}

export interface DocCodeBlock {
  type: 'code';
  title?: string;
  language?: 'zera' | 'c' | 'cpp' | 'bash' | 'json' | 'text';
  code: string;
  runnable?: boolean;
}

export interface DocCalloutBlock {
  type: 'callout';
  title?: string;
  text: string;
}

export interface DocListBlock {
  type: 'list';
  ordered?: boolean;
  items: string[];
}

export interface DocParagraphBlock {
  type: 'p';
  text: string;
}

export interface DocApiComponentBlock {
  type: 'api-component';
  component:
    | 'keywords'
    | 'precedence'
    | 'c-api'
    | 'builtins-overview'
    | 'builtins-list'
    | 'exceptions-list'
    | 'methods-Array'
    | 'methods-Map'
    | 'methods-String'
    | 'methods-Range';
}

export type DocContentBlock =
  | DocParagraphBlock
  | DocCodeBlock
  | DocTableBlock
  | DocCalloutBlock
  | DocListBlock
  | DocApiComponentBlock;

export interface DocSection {
  id: string;
  title: string;
  blocks: DocContentBlock[];
}

export interface DocPage {
  slug: string; // e.g. 'intro/what-is-zera'
  category: DocCategoryKey;
  title: string;
  summary: string;
  sources?: SourceRef[];
  sections: DocSection[];
}
