import type { DocPage } from './types';

export const builtinsPages: DocPage[] = [
  {
    slug: 'builtins/overview',
    category: 'builtins',
    title: 'Builtins & Methods Overview',
    summary: 'Summary of global built-in functions, exception classes, and native collection/string methods.',
    sources: [{ file: 'src/vm/zera_builtins.c', line: 1 }, { file: 'src/vm/zera_methods.c', line: 1 }],
    sections: [
      {
        id: 'summary',
        title: 'Inventory',
        blocks: [
          {
            type: 'p',
            text: 'All built-ins, exception types, and collection methods below are synchronized directly with src/vm/zera_builtins.c and src/vm/zera_methods.c. Every entry links to its exact registration line and includes a runnable WebAssembly example.',
          },
          { type: 'api-component', component: 'builtins-overview' },
        ],
      },
    ],
  },
  {
    slug: 'builtins/global-functions',
    category: 'builtins',
    title: 'Global Built-in Functions',
    summary: 'All 25 global built-in functions registered into vm->globals on startup.',
    sources: [{ file: 'src/vm/zera_builtins.c', line: 391 }],
    sections: [
      {
        id: 'global-list',
        title: 'Built-in Functions',
        blocks: [{ type: 'api-component', component: 'builtins-list' }],
      },
    ],
  },
  {
    slug: 'builtins/exceptions',
    category: 'builtins',
    title: 'Built-in Exceptions',
    summary: 'All 11 built-in Exception hierarchy classes.',
    sources: [{ file: 'src/vm/zera_builtins.c', line: 479 }],
    sections: [
      {
        id: 'exception-hierarchy',
        title: 'Exception Hierarchy',
        blocks: [{ type: 'api-component', component: 'exceptions-list' }],
      },
    ],
  },
  {
    slug: 'builtins/array-methods',
    category: 'builtins',
    title: 'Array Methods',
    summary: 'All 31 native methods available on Array values.',
    sources: [{ file: 'src/vm/zera_methods.c', line: 917 }],
    sections: [
      {
        id: 'array-methods',
        title: 'Array API Reference',
        blocks: [{ type: 'api-component', component: 'methods-Array' }],
      },
    ],
  },
  {
    slug: 'builtins/map-methods',
    category: 'builtins',
    title: 'Map Methods',
    summary: 'All 11 native methods available on Map dictionaries.',
    sources: [{ file: 'src/vm/zera_methods.c', line: 1112 }],
    sections: [
      {
        id: 'map-methods',
        title: 'Map API Reference',
        blocks: [{ type: 'api-component', component: 'methods-Map' }],
      },
    ],
  },
  {
    slug: 'builtins/string-methods',
    category: 'builtins',
    title: 'String Methods',
    summary: 'All 42 native UTF-8 String methods and aliases.',
    sources: [{ file: 'src/vm/zera_methods.c', line: 1722 }],
    sections: [
      {
        id: 'string-methods',
        title: 'String API Reference',
        blocks: [{ type: 'api-component', component: 'methods-String' }],
      },
    ],
  },
  {
    slug: 'builtins/range-methods',
    category: 'builtins',
    title: 'Range Methods',
    summary: 'All 4 native methods available on Range objects.',
    sources: [{ file: 'src/vm/zera_methods.c', line: 1815 }],
    sections: [
      {
        id: 'range-methods',
        title: 'Range API Reference',
        blocks: [{ type: 'api-component', component: 'methods-Range' }],
      },
    ],
  },
];
