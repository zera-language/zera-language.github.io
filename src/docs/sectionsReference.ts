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
    summary: 'Create pure Zera or native C dynamic-library packages using include/zera.h, zpm.json, cross-platform builds, and registry publishing.',
    sources: [
      { file: 'include/zera.h', line: 196 },
      { file: 'src/vm/zera_module.c', line: 438 },
      { file: 'tools/zpm/manifest.zera', line: 1 },
      { file: 'tools/zpm/builder.zera', line: 1 },
    ],
    sections: [
      {
        id: 'scaffold-with-zpm',
        title: '0. Scaffold a Typed Package with zpm',
        blocks: [
          {
            type: 'p',
            text: 'Start a new package with an explicit package type. Use `zera` for a package written entirely in Zera, or `native` for a package that builds a C dynamic library and exposes it through an `init.zera` wrapper.',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'zpm create my-utils --type zera\nzpm create my-addon --type native\n\ncd my-addon\nzpm validate .\nzpm build .',
          },
          {
            type: 'callout',
            title: 'Generated structure',
            text: '`zpm create` generates `zpm.json`, `init.zera`, README, examples, and tests. Native packages also receive `src/plugin.c` and a cross-platform Makefile.',
          },
        ],
      },
      {
        id: 'package-types-and-layout',
        title: '1. Typed Zera vs Native C Packages',
        blocks: [
          {
            type: 'p',
            text: 'Zera supports two explicit package types. Set `"type": "zera"` for packages written entirely in `.zera` files; they do not compile and must not define `"build"`. Set `"type": "native"` for packages that compile a platform dynamic library (`.dll`, `.so`, `.dylib`) wrapped by an idiomatic Zera API in `init.zera`. Older manifests without `type` remain supported through build-field inference.',
          },
          {
            type: 'code',
            title: 'package layout',
            language: 'text',
            code: 'my_pkg/\n  zpm.json          # Metadata, explicit type, compatibility & dependencies\n  init.zera         # Entrypoint loaded by `import my_pkg`\n  helpers.zera      # Optional Zera submodules\n  Makefile          # Native packages only\n  src/\n    _my_pkg.c       # Native packages only: exports `zera_plugin_init(vm, mod)`',
          },
          {
            type: 'p',
            text: 'When Zera executes `import my_pkg`, the module loader searches in strict precedence: `stdlib/`, then project-local `zera_packages/` (walking upward from the calling script), and finally global/shared packages in `ZERA_PACKAGES_PATH` or `<zera>/packages/`. Local project packages always override global installs (`-g`).',
          },
        ],
      },
      {
        id: 'writing-dynamic-plugin-c',
        title: '2. Writing a Native Dynamic Library with include/zera.h',
        blocks: [
          {
            type: 'p',
            text: 'Native plugins compile against the single self-contained header `include/zera.h` and export one initialization symbol: `ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod)`. Every C function exposed to Zera uses the signature `bool fn(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out)`.',
          },
          {
            type: 'table',
            headers: ['Category', 'Key Symbols in include/zera.h', 'Purpose'],
            rows: [
              ['Plugin Entrypoint', 'ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod)', 'Called once when the dynamic library is first imported; registers functions & values into `mod`.'],
              ['Module Registration', 'zeraModuleEntry, ZERA_MODULE_FN(name, fn, arity), ZERA_MODULE_VAL(name, val), zera_moduleExportEntries(vm, mod, entries, count)', 'Batch-register functions (`arity >= 0` exact or `-1` variadic) and constants on `mod`.'],
              ['Value Checks', 'zera_isNull, zera_isBool, zera_isInt, zera_isFloat, zera_isNumber, zera_isString, zera_isArray, zera_isMap, zera_isRange, zera_isHandle', 'Type-check arguments safely (`zera_isInt` matches both 48-bit Int and heap BigInt).'],
              ['Value Readers', 'zera_asBool, zera_asInt, zera_tryAsInt, zera_asFloat, zera_asNumber, zera_asCString, zera_asHandleData', 'Extract C values (`int64_t`, `double`, `const char*`, `void*`) from validated `zeraValue`.'],
              ['Constructors', 'zera_valNull(), zera_valBool(b), zera_valInt(vm, i64), zera_valNumber(d), zera_valCString(vm, s), zera_valString(vm, s, len), zera_valArray(vm), zera_valMap(vm), zera_valIntRange(vm, start, end, inclusive), zera_valFloatRange(vm, start, end, inclusive)', 'Create primitive or heap-allocated return values assigned to `*out`.'],
              ['Strings', 'zera_stringLength(s), zera_stringUtf8Length(s), zera_stringEquals(a, b), zera_stringConcat(vm, a, b)', 'Inspect byte/UTF-8 character lengths, compare strings, and concatenate without manual buffers.'],
              ['Arrays & Ranges', 'zera_arrayLength(a), zera_arrayGet(a, i), zera_arrayAppend(vm, a, v), zera_arrayPop(a, &out), zera_arrayClear(a), zera_rangeLength(r), zera_rangeToArray(vm, r)', 'Mutate arrays and inspect or materialize integer/float ranges cleanly.'],
              ['Maps', 'zera_mapSetStr(vm, m, k, v), zera_mapGetStr(m, k, &out), zera_mapSetVal(vm, m, k, v), zera_mapGetVal(m, k, &out), zera_mapHasVal(m, k), zera_mapDeleteVal(m, k), zera_mapClearVal(m)', 'Read, insert, test, delete, and clear entries using either C strings or arbitrary `zeraValue` keys.'],
              ['Handles & GC Pinning', 'zera_valHandle(vm, data, tag, finalizerFn), zera_closeHandleValue(vm, h), zera_push(vm, v), zera_pop(vm), zera_pinValue(vm, v)', 'Wrap C pointers with automatic GC finalizers and protect heap values across allocations.'],
              ['Error Raising', 'zera_raiseError(vm, zeraErrorKind, fmt, ...)', 'Raise typed Zera exceptions (`ZERA_ERR_TYPE`, `ZERA_ERR_VALUE`, `ZERA_ERR_RUNTIME`, `ZERA_ERR_INDEX`) and return `false`.'],
            ],
          },
          {
            type: 'code',
            title: 'src/_my_pkg.c',
            language: 'c',
            code: `#include <stdlib.h>
#include "zera.h"

typedef struct {
    int64_t value;
} CounterState;

static void counter_free(zeraVM* vm, void* data) {
    (void)vm;
    free(data);
}

static bool pkg_newCounter(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out) {
    (void)argCount;
    int64_t initial = 0;
    if (!zera_tryAsInt(args[0], &initial)) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "Counter initial value must be an Int.");
    }
    CounterState* st = (CounterState*)malloc(sizeof(CounterState));
    if (st == NULL) {
        return zera_raiseError(vm, ZERA_ERR_RUNTIME, "Out of memory allocating Counter.");
    }
    st->value = initial;
    *out = zera_valHandle(vm, st, "Counter", counter_free);
    return true;
}

static bool pkg_add(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out) {
    (void)argCount;
    if (!zera_isHandle(args[0], "Counter") || !zera_isInt(args[1])) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "add() expects (Counter, Int).");
    }
    CounterState* st = (CounterState*)zera_asHandleData(args[0]);
    if (st == NULL) {
        return zera_raiseError(vm, ZERA_ERR_VALUE, "Counter handle has already been closed.");
    }
    st->value += zera_asInt(args[1]);
    *out = zera_valInt(vm, st->value);
    return true;
}

ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod) {
    // Pin heap values with zera_push()/zera_pop() around zera_moduleExportVal if GC may run.
    zeraValue tag = zera_valCString(vm, "1.0.0");
    zera_push(vm, tag);
    zera_moduleExportVal(vm, mod, "PLUGIN_VERSION", tag);
    zera_pop(vm);

    const zeraModuleEntry entries[] = {
        ZERA_MODULE_FN("newCounter", pkg_newCounter, 1),
        ZERA_MODULE_FN("add",        pkg_add,        2),
    };
    return zera_moduleExportEntries(vm, mod, entries, 2);
}`,
          },
        ],
      },
      {
        id: 'building-and-calling-dynamic-libs',
        title: '3. Compiling & Calling Dynamic Libraries',
        blocks: [
          {
            type: 'p',
            text: 'Plugins link against Zera\'s shared library (`-DZERA_SHARED` and `-lzera`). When `zpm install` or `zpm build` executes your `build.command`, it exports `ZERA_HOME`, `ZERA_INCLUDE_DIR`, and `ZERA_LIB_DIR` automatically so builds work inside any user project:',
          },
          {
            type: 'code',
            title: 'Makefile',
            language: 'bash',
            code: `CC       = gcc
ZERA_INC ?= $(ZERA_INCLUDE_DIR)
ZERA_LIB ?= $(ZERA_LIB_DIR)
CFLAGS   = -Wall -Wextra -std=c99 -O2 -DZERA_SHARED -I"$(ZERA_INC)"

ifeq ($(OS),Windows_NT)
  OUT     = _my_pkg.dll
  LDFLAGS = -L"$(ZERA_LIB)" -lzera -lm
  RM_OUT  = @if exist $(OUT) del /f /q $(OUT)
else
  CFLAGS += -fPIC
  ifeq ($(shell uname -s),Darwin)
    OUT     = _my_pkg.dylib
    LDFLAGS = -L"$(ZERA_LIB)" -lzera -lm -Wl,-rpath,"$(ZERA_LIB)"
  else
    OUT     = _my_pkg.so
    LDFLAGS = -L"$(ZERA_LIB)" -lzera -lm -Wl,-rpath,'$(ZERA_LIB)'
  endif
  RM_OUT = @rm -f $(OUT)
endif

all: $(OUT)

$(OUT): src/_my_pkg.c
	$(CC) -shared $(CFLAGS) $^ -o $@ $(LDFLAGS)

clean:
	$(RM_OUT)`,
          },
          {
            type: 'p',
            text: 'Inside `init.zera`, import the compiled shared library using a relative extension-free path (`"./_my_pkg"`). Zera automatically appends `.dll` on Windows, `.so` on Linux, or `.dylib` on macOS, invokes `zera_plugin_init`, and caches the module namespace so you can expose clean classes and helpers:',
          },
          {
            type: 'code',
            title: 'init.zera',
            language: 'zera',
            code: `import "./_my_pkg" as _native

let PLUGIN_VERSION = _native.PLUGIN_VERSION

class Counter:
    private handle

    init(initial = 0):
        self.handle = _native.newCounter(initial)
    end

    add(delta = 1):
        return _native.add(self.handle, delta)
    end
end`,
          },
        ],
      },
      {
        id: 'writing-zpm-json',
        title: '4. Configuring zpm.json & Dependency Checks',
        blocks: [
          {
            type: 'p',
            text: 'Use `"type": "zera"` for pure packages and omit `"build"` completely. Use `"type": "native"` for packages with a C extension and configure `"build"` with the command, clean command, and expected platform outputs. During `zpm build`, zpm verifies every entry in `"dependencies"` first and aborts cleanly if a dependency cannot be resolved or causes a version conflict.',
          },
          {
            type: 'code',
            title: 'package type',
            language: 'text',
            code: '"type": "zera"   # Pure Zera package\n"type": "native" # Native C package with a build section',
          },
          {
            type: 'code',
            title: 'zpm.json',
            language: 'text',
            code: '{\n  "name": "my_pkg",\n  "version": "1.0.0",\n  "description": "Counter utility with native C acceleration.",\n  "author": {\n    "name": "Your Name",\n    "email": "you@example.com"\n  },\n  "license": "MIT",\n  "repository": {\n    "type": "git",\n    "url": "https://github.com/your-user/my_pkg.git"\n  },\n  "zera": {\n    "version": ">=1.0.0"\n  },\n  "build": {\n    "command": "make",\n    "clean": "make clean",\n    "output": {\n      "windows": "_my_pkg.dll",\n      "linux": "_my_pkg.so",\n      "macos": "_my_pkg.dylib"\n    }\n  },\n  "dependencies": {}\n}',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'zpm validate .\nzpm build .        # Verifies dependencies, runs build.command, checks build.output\nzpm list           # Displays [zera] or [ready]/[needs build] for native',
          },
        ],
      },
      {
        id: 'versioning-and-constraints',
        title: '5. Versioning & Dependency Constraints',
        blocks: [
          {
            type: 'p',
            text: 'Package versions use strict Semantic Versioning in `MAJOR.MINOR.PATCH` form. Dependency constraints support exact versions, caret ranges, tilde ranges, comparisons, and OR groups.',
          },
          {
            type: 'code',
            title: 'zpm.json',
            language: 'text',
            code: '"version": "1.2.3"\n\n"dependencies": {\n  "utils": "^1.2.0",\n  "graphics": "~2.1.3",\n  "legacy": ">=1.0.0 <2.0.0",\n  "dual": "1.0.0 || >=2.0.0"\n}',
          },
          {
            type: 'callout',
            title: 'Reproducible installs',
            text: '`zpm.lock` records resolved package versions. Keep it with the project when you need repeatable installations.',
          },
        ],
      },
      {
        id: 'testing-publishing',
        title: '6. Testing Locally & Publishing',
        blocks: [
          {
            type: 'p',
            text: 'Test your package end-to-end inside a clean project using `ZERA_REGISTRY_URL` (pointing to a local folder containing packages) or directly from a Git URL:',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# 1. Test against a local directory of packages\nZERA_REGISTRY_URL=/path/to/local-packages zpm install my_pkg\n\n# 2. Test directly from Git\nzpm install https://github.com/your-user/my_pkg.git\n\n# 3. Verify importing & running it\nzera -e "import my_pkg\nlet c = new my_pkg.Counter(10)\nprint(c.add(5))"',
          },
          {
            type: 'callout',
            title: 'Publishing to Official Packages',
            text: 'Open a Pull Request against github.com/zera-language/packages adding your package folder (`<name>/zpm.json`, sources, and examples). Once merged, GitHub Actions updates index.json automatically so `zpm install <name>` and the website catalog pick it up.',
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

    if (zera_interpret(vm, "<host>",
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
