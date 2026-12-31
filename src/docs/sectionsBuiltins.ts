import type { DocPage } from './types';

export const builtinsPages: DocPage[] = [
  {
    slug: 'builtins/overview',
    category: 'builtins',
    title: 'Builtins & Methods Overview',
    summary: 'Summary of global built-in functions, exception classes, and native collection/string methods.',
    sections: [
      {
        id: 'summary',
        title: 'Inventory',
        blocks: [
          {
            type: 'p',
            text: 'This reference lists the public built-in functions, exception types, and collection methods available to Zera programs. Where an example is marked runnable, you can try it in the WebAssembly Playground.',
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
    summary: 'The global built-in functions available without importing a module.',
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
    summary: 'All 13 built-in Exception hierarchy classes.',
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
    sections: [
      {
        id: 'range-methods',
        title: 'Range API Reference',
        blocks: [{ type: 'api-component', component: 'methods-Range' }],
      },
    ],
  },
];
