import type { DocPage } from './types';

export const referencePages: DocPage[] = [
  {
    slug: 'reference/types',
    category: 'reference',
    title: 'Types & Values',
    summary: 'The values you can create, combine, compare, and pass to functions in Zera.',
    sources: [{ file: 'include/zera.h', line: 44 }],
    sections: [
      {
        id: 'value-kinds',
        title: 'Value kinds',
        blocks: [
          {
            type: 'p',
            text: 'Zera programs work with numbers, strings, booleans, Null, arrays, maps, ranges, functions, classes, modules, and asynchronous tasks. Use the type and collection guides to learn how each value behaves, which operations it supports, and what errors to expect.',
          },
        ],
      },
    ],
  },
  {
    slug: 'reference/syntax-rules',
    category: 'reference',
    title: 'Syntax Rules',
    summary: 'Lexical rules, comment nesting, semicolons, and same-line postfix constraints.',
    sources: [{ file: 'src/compiler/zera_scanner.c', line: 170 }, { file: 'src/compiler/zera_parser.c', line: 874 }],
    sections: [
      {
        id: 'rules',
        title: 'Lexical & Parsing Rules',
        blocks: [
          {
            type: 'list',
            items: [
              'Semicolons (";") are disallowed everywhere and immediately produce a lexical error.',
              'Block comments #* ... *# can be nested arbitrarily deep and must be balanced.',
              'Call (, index [, and postfix ++/-- tokens must appear on the same source line as the target expression.',
              'Numeric literals support optional single underscores between digits (e.g. 1_000_000, 0xFF_00) but forbid leading, trailing, or consecutive underscores.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'reference/runtime-semantics',
    category: 'reference',
    title: 'Runtime Semantics',
    summary: 'Equality rules, hashing, integer overflow promotion, and exception diagnostics.',
    sources: [{ file: 'src/core/zera_value.c', line: 1 }, { file: 'src/vm/zera_vm.c', line: 780 }],
    sections: [
      {
        id: 'semantics',
        title: 'Key Runtime Rules',
        blocks: [
          {
            type: 'list',
            items: [
              'Structural Equality: Arrays and Maps compare deeply with cycle protection.',
              'Map Key Hashing: Arrays and Maps are unhashable and raise TypeError when used as Map keys.',
              'Cross-Type Numeric Equality: Int(5) == Float(5.0) == BigInt(5) is True.',
              'Integer Overflow Promotion: Exceeding 48-bit small Int bounds promotes automatically to heap BigInt rather than overflowing.',
              'String & Range Subscripts: Out-of-bounds indices raise IndexError; negative indices count from the end.',
              'Object String Representation: `str(val)` and `print(val)` format values uniformly as `<class Name>`, `<Name instance>`, `<function name>`, `<anonymous function>`, `<lambda>`, `<native function>`, `<module name>`, `<range start to end>`, and `<task state>` (with Exception instances formatted as `Type: message`).',
            ],
          },
        ],
      },
    ],
  },
];
