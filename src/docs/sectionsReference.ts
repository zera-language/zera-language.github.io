import type { DocPage } from './types';

export const referencePages: DocPage[] = [
  {
    slug: 'reference/grammar',
    category: 'reference',
    title: 'Complete Grammar',
    summary: 'Formal EBNF summary derived directly from zera_parser.c.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1 }],
    sections: [
      {
        id: 'ebnf',
        title: 'Grammar Specification',
        blocks: [
          {
            type: 'code',
            title: 'zera-grammar.ebnf',
            language: 'text',
            code: `program        -> declaration* EOF ;
declaration    -> classDecl | fnDecl | varDecl | statement ;

varDecl        -> ("let" | "const") IDENT ("," IDENT)* ("=" expr ("," expr)*)? ;
fnDecl         -> "fn" IDENT "(" paramList? ")" ":" blockBody "end" ;
paramList      -> ("..." IDENT | IDENT ("=" expr)?) ("," ("..." IDENT | IDENT ("=" expr)?))* ;

classDecl      -> "class" IDENT ("of" IDENT)? ":" classMember* "end" ;
classMember    -> ("public" | "protected" | "private")?
                  (IDENT "(" paramList? ")" ":" blockBody "end" | IDENT ("," IDENT)* ("=" expr ...)? ) ;

statement      -> forStmt | ifStmt | importStmt | fromImportStmt | "break" | "continue"
                | "return" expr? | "throw" expr | tryStmt | doWhileStmt
                | matchStmt | whileStmt | ":" blockBody "end" | multiOrExprStmt ;

ifStmt         -> "if" expr ":" stmt* ("elif" ifTail | "else" (ifTail | ":" blockBody "end") | "end") ;
whileStmt      -> "while" expr ":" blockBody "end" ;
doWhileStmt    -> "do" ":" stmt* "while" expr ;
matchStmt      -> "match" expr ":" ("case" expr ("," expr)* ":" stmt*)* ("default" ":" stmt*)? "end" ;
forStmt        -> "for" IDENT ("," IDENT)? "in" expr ":" blockBody "end" ;
tryStmt        -> "try" ":" stmt* ("catch" IDENT? ("of" expr)? ":" stmt*)* ("finally" ":" stmt*)? "end" ;
importStmt     -> "import" (STRING | IDENT) ("as" IDENT)? ;
fromImportStmt -> "from" (STRING | IDENT) "import" ("*" | "{" idList "}" ("as" "{" idList "}")? | aliasList) ;`,
          },
        ],
      },
    ],
  },
  {
    slug: 'reference/keywords',
    category: 'reference',
    title: 'Keywords & Reserved Identifiers',
    summary: 'All 38 reserved keywords scanned in src/compiler/zera_scanner.c.',
    sources: [{ file: 'src/compiler/zera_scanner.c', line: 393 }],
    sections: [
      {
        id: 'keywords-table',
        title: 'Keyword Reference (Source-Synchronized)',
        blocks: [
          {
            type: 'p',
            text: 'Zera keywords are case-sensitive (for example True, False, and Null are capitalized while fn, let, and self are lowercase). self and super are also reserved tokens.',
          },
          { type: 'api-component', component: 'keywords' },
        ],
      },
    ],
  },
  {
    slug: 'reference/operators-precedence',
    category: 'reference',
    title: 'Operators, Precedence & Associativity',
    summary: 'Pratt parser binding levels from assignment to primary expressions.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 39 }, { file: 'src/compiler/zera_parser.c', line: 790 }],
    sections: [
      {
        id: 'precedence-table',
        title: 'Precedence Hierarchy (Lowest to Highest)',
        blocks: [
          { type: 'api-component', component: 'precedence' },
        ],
      },
    ],
  },
  {
    slug: 'reference/types',
    category: 'reference',
    title: 'Types & Value Representation',
    summary: '64-bit NaN-boxing layout, fallback struct mode, and heap object tags.',
    sources: [{ file: 'include/zera.h', line: 44 }],
    sections: [
      {
        id: 'nan-boxing',
        title: 'NaN-Boxing Layout (ZERA_NAN_BOXING)',
        blocks: [
          {
            type: 'p',
            text: 'By default include/zera.h enables ZERA_NAN_BOXING so every zeraValue fits in 64 bits (uint64_t): IEEE-754 doubles occupy non-quiet-NaN encodings, 48-bit small integers set (QNAN | TAG_INT_BIT), Null/False/True use low tags 1/2/3, and heap zeraObj* pointers set (SIGN_BIT | QNAN). When compiled without ZERA_NAN_BOXING, a tagged union struct is used.',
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
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'reference/c-embedding-api',
    category: 'reference',
    title: 'C Embedding API',
    summary: 'Public C API functions, error kinds, handles, and GC pinning from include/zera.h.',
    sources: [{ file: 'include/zera.h', line: 1 }],
    sections: [
      {
        id: 'c-api-list',
        title: 'Exported C Functions & Macros',
        blocks: [{ type: 'api-component', component: 'c-api' }],
      },
    ],
  },
];

export const tutorialPages: DocPage[] = [
  {
    slug: 'tutorials/getting-started',
    category: 'tutorials',
    title: 'Tutorial: Language Basics',
    summary: 'Build a small task scheduler score calculator using functions, arrays, maps, and loops.',
    sources: [{ file: 'tests/language/functions/04_defaults_and_rest.zera', line: 1 }],
    sections: [
      {
        id: 'task-scorer',
        title: 'Step-by-Step Program',
        blocks: [
          {
            type: 'code',
            title: 'tasks.zera',
            code: 'fn summarize(title, ...scores):\n    if len(scores) == 0:\n        return {"title": title, "avg": 0.0, "max": 0}\n    end\n    return {\n        "title": title,\n        "avg": scores.sum() / len(scores),\n        "max": scores.max()\n    }\nend\n\nlet report = summarize("VM Benchmarks", 12, 18, 15, 21)\nprint(report["title"], report["avg"], report["max"])',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'tutorials/oop-and-visibility',
    category: 'tutorials',
    title: 'Tutorial: OOP & Encapsulation',
    summary: 'Use private fields, protected helpers, inheritance, and instanceof cleanly.',
    sources: [{ file: 'tests/language/oop/04_visibility_public_protected_private.zera', line: 1 }],
    sections: [
      {
        id: 'encapsulation',
        title: 'Encapsulated Account Hierarchy',
        blocks: [
          {
            type: 'code',
            title: 'bank.zera',
            code: 'class Ledger:\n    protected entries = []\n    protected record(kind, amount):\n        self.entries.append({"kind": kind, "amount": amount})\n    end\n    count(): return len(self.entries) end\nend\n\nclass Wallet of Ledger:\n    private balance = 0\n    init(initial = 0): self.balance = initial end\n    add(amount):\n        self.balance += amount\n        self.record("credit", amount)\n        return self.balance\n    end\nend\n\nlet w = new Wallet(100)\nprint(w.add(50), w.count(), w instanceof Ledger)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'tutorials/exceptions-and-files',
    category: 'tutorials',
    title: 'Tutorial: Files, JSON & Exceptions',
    summary: 'Combine fs, json, and custom exception classes safely using try/catch/finally.',
    sources: [{ file: 'stdlib/fs/init.zera', line: 1 }, { file: 'stdlib/json/init.zera', line: 1 }],
    sections: [
      {
        id: 'json-files',
        title: 'Writing & Reading Config Files (WASM MEMFS Ready)',
        blocks: [
          {
            type: 'code',
            title: 'config_demo.zera',
            code: 'import fs\nimport json\n\nlet cfg = {"app": "zera-demo", "threads": 4}\nfs.withFile("/tmp/cfg.json", fn(f):\n    f.write(json.pretty(cfg, 2))\nend, "w")\n\nlet loaded = json.decode(fs.read("/tmp/cfg.json"))\nprint(loaded["app"], loaded["threads"])',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'tutorials/building-packages',
    category: 'tutorials',
    title: 'Tutorial: Building & Publishing Packages',
    summary: 'Create pure Zera or native C packages with zpm.json, build locally with zpm, and publish to the official registry.',
    sources: [{ file: 'tools/zpm/manifest.zera', line: 1 }, { file: 'tools/zpm/builder.zera', line: 1 }],
    sections: [
      {
        id: 'package-structure',
        title: '1. Package Layout',
        blocks: [
          {
            type: 'p',
            text: 'A Zera package is a directory containing a zpm.json manifest and a Zera module entrypoint (init.zera), optionally paired with a native C plugin compiled into a shared library.',
          },
          {
            type: 'code',
            title: 'package layout',
            language: 'text',
            code: 'my_pkg/\n  zpm.json          # Package metadata, zera compatibility, build & dependencies\n  init.zera         # Entrypoint loaded by `import my_pkg`\n  helpers.zera      # Optional submodules imported via `./helpers.zera`\n  Makefile          # Optional native C plugin build\n  src/\n    _my_pkg.c       # Exports `zera_plugin_init(zeraVM* vm, zeraObjModule* mod)`',
          },
          {
            type: 'p',
            text: 'When Zera executes `import my_pkg`, the module resolver searches `zera_packages/my_pkg/` upward from the running script directory before checking `ZERA_PACKAGES_PATH`.',
          },
        ],
      },
      {
        id: 'writing-zpm-json',
        title: '2. Creating & Validating zpm.json',
        blocks: [
          {
            type: 'p',
            text: 'Run `zpm init my_pkg` or author `zpm.json` manually. Use `dependencies` to declare SemVer constraints on other packages and `build` if your package ships native C code:',
          },
          {
            type: 'code',
            title: 'zpm.json',
            language: 'text',
            code: '{\n  "name": "my_pkg",\n  "version": "1.0.0",\n  "description": "Reusable Zera utility package.",\n  "author": {\n    "name": "Your Name",\n    "email": "you@example.com"\n  },\n  "license": "MIT",\n  "repository": {\n    "type": "git",\n    "url": "https://github.com/your-user/my_pkg.git"\n  },\n  "zera": {\n    "version": ">=1.0.0"\n  },\n  "build": {\n    "command": "make",\n    "clean": "make clean",\n    "output": {\n      "windows": "_my_pkg.dll",\n      "linux": "_my_pkg.so",\n      "macos": "_my_pkg.dylib"\n    }\n  },\n  "dependencies": {}\n}',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'zpm validate .\nzpm build .        # Runs build.command and verifies build.output for this OS',
          },
        ],
      },
      {
        id: 'native-makefile-env',
        title: '3. Native C Packages & ZERA_* Build Variables',
        blocks: [
          {
            type: 'p',
            text: 'During `zpm install` or `zpm build`, `zpm` automatically exports `ZERA_HOME`, `ZERA_INCLUDE_DIR`, and `ZERA_LIB_DIR` derived from the active Zera toolchain. Reading these variables in your `Makefile` lets users build your native package inside any project directory:',
          },
          {
            type: 'code',
            title: 'Makefile',
            language: 'bash',
            code: 'ZERA_INC ?= $(ZERA_INCLUDE_DIR)\nZERA_LIB ?= $(ZERA_LIB_DIR)\nCFLAGS   = -Wall -Wextra -std=c99 -O2 -DZERA_SHARED -I"$(ZERA_INC)"\nLDFLAGS  = -L"$(ZERA_LIB)" -lzera -lm',
          },
        ],
      },
      {
        id: 'testing-publishing',
        title: '4. Testing Locally & Publishing',
        blocks: [
          {
            type: 'p',
            text: 'Test your package inside a separate project either from a local directory registry or directly from your Git repository before submitting it to the official packages index:',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# Test from a local folder containing my_pkg/zpm.json\nZERA_REGISTRY_URL=/path/to/local-packages zpm install my_pkg\n\n# Or install directly from a Git URL\nzpm install https://github.com/your-user/my_pkg.git',
          },
          {
            type: 'callout',
            title: 'Publishing to Official Packages',
            text: 'To publish to the official catalog at github.com/zera-language/packages, open a Pull Request adding your package folder (or zpm.json manifest pointing to your repository). GitHub Actions automatically validates zpm.json and updates index.json on merge.',
          },
        ],
      },
    ],
  },
  {
    slug: 'tutorials/embedding-in-c',
    category: 'tutorials',
    title: 'Tutorial: Embedding Zera in C',
    summary: 'Host C99 integration registering custom modules and invoking Zera functions.',
    sources: [{ file: 'include/zera.h', line: 250 }, { file: 'README.md', line: 100 }],
    sections: [
      {
        id: 'c-host-example',
        title: 'Complete Host Program',
        blocks: [
          {
            type: 'code',
            title: 'host.c',
            language: 'c',
            code: `#include <stdio.h>
#include "zera.h"

static bool host_add(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out) {
    (void)argCount;
    if (!zera_isNumber(args[0]) || !zera_isNumber(args[1])) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "add() expects two numbers.");
    }
    *out = zera_valNumber(zera_asNumber(args[0]) + zera_asNumber(args[1]));
    return true;
}

int main(void) {
    zeraVM* vm = zera_newVM();
    if (vm == NULL) return 1;

    zera_setStdlibDir(vm, "stdlib");
    zera_registerStdModules(vm);

    const zeraModuleEntry hostEntries[] = {
        ZERA_MODULE_FN("add", host_add, 2),
        ZERA_MODULE_VAL("SCALE", zera_valNumber(10)),
    };
    zera_registerCModule(vm, "host", hostEntries, 2);

    if (zera_interpret(vm,
            "import host\\n"
            "fn calc(a, b): return host.add(a, b) * host.SCALE end") != ZERA_SUCCESS) {
        zera_freeVM(vm);
        return 1;
    }

    zeraValue args[2] = { zera_valNumber(3), zera_valNumber(4) };
    zeraValue res = zera_valNull();
    if (zera_callGlobal(vm, "calc", 2, args, &res)) {
        printf("Result: %.0f\\n", zera_asNumber(res));
    }

    zera_freeVM(vm);
    return 0;
}`,
          },
        ],
      },
    ],
  },
];
