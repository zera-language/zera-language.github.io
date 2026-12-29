import type { DocPage } from './types';

export const introPages: DocPage[] = [
  {
    slug: 'intro/what-is-zera',
    category: 'intro',
    title: 'What is Zera?',
    summary: 'Overview of the Zera programming language, its C99 VM implementation, and primary use cases.',
    sources: [{ file: 'include/zera.h', line: 1 }, { file: 'README.md', line: 1 }],
    sections: [
      {
        id: 'recommended-path',
        title: 'Recommended path for new users',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              'Use the Playground to validate the language without installing a local toolchain.',
              'For native development, install a C99 compiler and GNU Make, then build the repository with make.',
              'Create a file such as hello.zera, run it with the zera CLI, and continue with Running Programs & CLI for flags and exit codes.',
            ],
          },
          {
            type: 'callout',
            title: 'Windows note',
            text: 'The native build emits build/bin/zera.exe and zera.dll. Use a developer shell with GCC or Clang available on PATH, or follow the repository setup notes for your preferred toolchain.',
          },
        ],
      },
      {
        id: 'overview',
        title: 'Overview',
        blocks: [
          {
            type: 'p',
            text: 'Zera is a dynamically typed, object-oriented, bytecode-compiled programming language implemented in portable C99. It can run standalone scripts from the command line, execute interactively in a REPL, run inside browsers via WebAssembly, or be embedded directly into C and C++ applications through a single public header (include/zera.h).',
          },
          {
            type: 'callout',
            title: 'Zero Global Mutable State',
            text: 'Every Zera runtime instance is isolated in an independent zeraVM* struct created with zera_newVM(), allowing multiple VMs to coexist cleanly inside a single host process.',
          },
        ],
      },
      {
        id: 'core-capabilities',
        title: 'Verified Capabilities (v1.0.0)',
        blocks: [
          {
            type: 'list',
            items: [
              'Block-delimited syntax using colons (:) and end without semicolons.',
              'Native UTF-8 strings, Unicode identifiers, string interpolation ("${expr}"), and backtick raw strings (`raw ${expr}`).',
              '64-bit NaN-boxed zeraValue representation with automatic promotion between 48-bit small integers and arbitrary-precision base-10^9 BigInt.',
              'First-class functions, multi-line anonymous function expressions, concise arrow lambdas (fn(x) => expr), closures, defaults, and ...rest.',
              'Cooperative fiber-based async/await concurrency with an Event Loop, timers, futures, cancellation, and asyncio combinators.',
              'Single-inheritance classes with field initializers and runtime-enforced public, protected, and private visibility.',
              'Structured exception handling (try / catch / finally / throw) with 13 built-in Exception classes (including CancelledError & TimeoutError) and outer-to-inner stack traces.',
              'Isolated module system with relative file imports, wildcard/aliased imports, cycle detection, and dynamic C plugin loading (.dll / .so / .dylib).',
              '12 standard library modules: assert, asyncio, datetime, dir, fs, io, json, lang, math, os, path, and random.',
            ],
          },
          {
            type: 'code',
            title: 'hello.zera',
            code: 'import lang\n\nlet name = "Zera"\nprint("Hello from ${name} ${lang.VERSION} on ${lang.PLATFORM}!")',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/design-philosophy',
    category: 'intro',
    title: 'Design Philosophy',
    summary: 'Core engineering principles guiding Zera syntax, runtime safety, and C99 portability.',
    sources: [{ file: 'src/vm/zera_vm.c', line: 1 }, { file: 'include/zera.h', line: 1 }],
    sections: [
      {
        id: 'clarity-and-simplicity',
        title: 'Clarity Over Ceremony',
        blocks: [
          {
            type: 'p',
            text: 'Zera separates statement headers with a colon and closes blocks explicitly with end. Semicolons are intentionally rejected at the lexical level so line boundaries remain unambiguous without whitespace sensitivity traps.',
          },
          {
            type: 'p',
            text: 'Built-in collections (Array, Map, String, Range) provide consistent, explicit method APIs without implicit type coercion between incompatible types such as String + Int.',
          },
        ],
      },
      {
        id: 'pragmatic-runtime',
        title: 'Pragmatic Runtime Architecture',
        blocks: [
          {
            type: 'list',
            items: [
              'C99 Portability: Core VM and stdlib compile cleanly under -Wall -Wextra -std=c99 across GCC, Clang, MinGW, and Emscripten.',
              'Safe Numeric Semantics: Exact integer arithmetic automatically promotes on overflow instead of wrapping silently.',
              'Hybrid Stdlib: Performance-sensitive primitives live in C while ergonomic wrappers (default args, RAII helpers like fs.withFile) are written in Zera itself.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/language-goals',
    category: 'intro',
    title: 'Language Goals',
    summary: 'What Zera targets as a general-purpose scripting and embedded runtime.',
    sources: [{ file: 'README.md', line: 20 }],
    sections: [
      {
        id: 'goals',
        title: 'Primary Goals',
        blocks: [
          {
            type: 'list',
            items: [
              'Embeddable Scripting: Provide a clean C API with opaque native handles (zera_valHandle), GC pinning (zera_pinValue), and C module registration.',
              'Predictable Semantics: Enforce Python 3-style floor division (//) and Euclidean modulo (%), explicit boolean truthiness, and strict constant immutability (const).',
              'Batteries Included: Ship a compact, consistent 12-module standard library (including asyncio) without external C dependencies beyond the C99 standard library and platform OS headers.',
              'Native Interop: Enable full-featured native bindings such as the modular packages/raylib wrapper.',
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/architecture',
    category: 'intro',
    title: 'Architecture Overview',
    summary: 'End-to-end compilation and execution pipeline from UTF-8 source to bytecode VM.',
    sources: [{ file: 'src/compiler/zera_compiler.c', line: 1 }, { file: 'src/vm/zera_vm.c', line: 1 }],
    sections: [
      {
        id: 'pipeline',
        title: 'Compilation & Execution Pipeline',
        blocks: [
          {
            type: 'p',
            text: 'Zera executes programs in two explicit phases inside zera_interpret(): compile-time AST construction in an arena followed by direct bytecode emission, and runtime execution on a stack-based virtual machine.',
          },
          {
            type: 'table',
            headers: ['Stage', 'Module', 'Primary Responsibility'],
            rows: [
              ['1. Lexical Analysis', 'src/compiler/zera_scanner.c', 'Scans UTF-8 text, nested #* ... *# comments, raw/interpolated strings, and 40 keywords into tokens with (line, column).'],
              ['2. Parsing', 'src/compiler/zera_parser.c', 'Two-stage Vaughan Pratt expression parser + recursive-descent statements outputting Arena-allocated AST nodes.'],
              ['3. Code Generation', 'src/compiler/zera_compiler.c', 'Single-pass AST walk resolving locals, upvalues, const bindings, try/finally unwinding, and writing zeraBytecode chunks.'],
              ['4. Bytecode VM', 'src/vm/zera_vm.c', 'Stack machine executing opcodes with call frames, exception handlers, module isolation, and mark-sweep GC.'],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/installation',
    category: 'intro',
    title: 'Installation & Building',
    summary: 'Prerequisites and build commands for Windows, Linux, macOS, packages, and WebAssembly.',
    sources: [{ file: 'Makefile', line: 1 }, { file: 'wasm/Makefile', line: 1 }],
    sections: [
      {
        id: 'native-build',
        title: 'Building Native Zera',
        blocks: [
          {
            type: 'p',
            text: 'Zera requires a C99 compiler (GCC or Clang) and GNU Make. Clone the repository and run make:',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'git clone https://github.com/zera-language/zera.git\ncd zera\nmake              # Builds shared library, zera CLI, and zpm launcher in build/bin/\nmake env          # Builds and registers build/bin + ZERA_HOME in OS environment variables\nmake CC=clang     # Optional Clang build',
          },
          {
            type: 'p',
            text: 'Outputs are written to build/bin/zera.exe and zera.dll on Windows, or build/bin/zera and libzera.so / libzera.dylib on Linux and macOS.',
          },
        ],
      },
      {
        id: 'wasm-build',
        title: 'Building WebAssembly & Packages',
        blocks: [
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'make -C wasm      # Builds CLI and ES6 web runtime via Emscripten (emcc)\nzpm install raylib # Installs official packages via zpm (https://github.com/zera-language/packages)',
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/first-program',
    category: 'intro',
    title: 'First Program',
    summary: 'Writing and running your first Zera script with functions, loops, and string interpolation.',
    sources: [{ file: 'src/cli/main.c', line: 1 }],
    sections: [
      {
        id: 'hello-world',
        title: 'Hello World & Functions',
        blocks: [
          {
            type: 'p',
            text: 'Save the code below as greet.zera and run it with the Zera interpreter, or test it directly in the browser below:',
          },
          {
            type: 'code',
            title: 'greet.zera',
            code: 'fn factorial(n):\n    let acc = 1\n    for i in 2..n:\n        acc *= i\n    end\n    return acc\nend\n\nfor n in [1, 5, 10, 20]:\n    print("${n}! = ${factorial(n)}")\nend',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/running-programs',
    category: 'intro',
    title: 'Running Programs & CLI',
    summary: 'Command-line flags, exit codes, syntax checking, JSON diagnostics, inline evaluation, and REPL mode.',
    sources: [{ file: 'src/cli/main.c', line: 28 }, { file: 'src/cli/zera_cli_check.c', line: 1 }],
    sections: [
      {
        id: 'cli-usage',
        title: 'CLI Options',
        blocks: [
          {
            type: 'code',
            title: 'zera --help',
            language: 'text',
            code: 'Usage: zera [options] [script.zera [args...]]\n\nOptions:\n  -c, --check           Parse without executing (syntax check)\n  --json                Emit structured JSON diagnostics array to stdout\n  -e, --eval code       Evaluate inline Zera source code and exit\n  -d, --dis             Disassemble compiled bytecode chunks\n  -trace, --trace       Trace VM stack and instructions during execution\n  -gc, --gc             Enable stress GC and GC telemetry logging\n  -v, --version         Show Zera version and exit\n  -h, --help            Show this help message and exit',
          },
        ],
      },
      {
        id: 'exit-codes',
        title: 'Exit Codes',
        blocks: [
          {
            type: 'table',
            headers: ['Code', 'Condition', 'Constant in zera.h'],
            rows: [
              ['0', 'Program succeeded without uncaught errors', 'ZERA_SUCCESS'],
              ['64', 'Invalid CLI flags or missing argument', '—'],
              ['65', 'Lexical, syntax, or compile-time semantic error', 'ZERA_COMPILE_ERROR'],
              ['70', 'Uncaught runtime exception or file read error', 'ZERA_RUNTIME_ERROR'],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/editors',
    category: 'intro',
    title: 'Editor Extensions (VS Code & Antigravity)',
    summary: 'Official editor integration for .zera files with syntax highlighting, snippets, runner, and live parser diagnostics.',
    sources: [{ file: 'src/cli/zera_cli_check.c', line: 1 }],
    sections: [
      {
        id: 'editor-features',
        title: 'Included Features (v1.1.0)',
        blocks: [
          {
            type: 'p',
            text: 'The official zera-language extension (github.com/zera-language/editors) supports both Visual Studio Code and Antigravity IDE.',
          },
          {
            type: 'list',
            items: [
              'Full TextMate grammar covering async/await, arrow lambdas (=>), ranges (../...), raw/interpolated strings, nested #* ... *# comments, all built-ins, exception classes, and all 12 stdlib modules.',
              'Automatic bracket closing, indentation rules, and block folding for : ... end, do ... while, and public/protected/private async methods.',
              'Live parser diagnostics powered by `zera --check --json <file>` while typing (with debouncing and automatic cancellation of stale checks).',
              'Built-in snippets (`fn`, `afn`, `lam`, `class`, `if`, `ife`, `for`, `while`, `do`, `match`, `try`) plus `Zera: Run Current File` and `Zera: Check Current File` commands.',
            ],
          },
        ],
      },
      {
        id: 'editor-install',
        title: 'Installation',
        blocks: [
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'git clone https://github.com/zera-language/editors.git\ncd editors/vscode\n\n# Install packaged extension into VS Code or Antigravity IDE\ncode --install-extension zera-language-1.1.0.vsix --force\nantigravity-ide --install-extension zera-language-1.1.0.vsix --force',
          },
        ],
      },
      {
        id: 'editor-settings',
        title: 'Extension Settings',
        blocks: [
          {
            type: 'table',
            headers: ['Setting', 'Default', 'Description'],
            rows: [
              ['zera.executablePath', '"zera"', 'Path to the Zera CLI binary; automatically checks workspace build/bin/zera when left as "zera".'],
              ['zera.diagnostics.enable', 'true', 'Enable live parser syntax diagnostics via `zera --check --json`.'],
              ['zera.diagnostics.delayMs', '250', 'Debounce delay (ms) before checking unsaved edits while typing.'],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/project-structure',
    category: 'intro',
    title: 'Project Structure',
    summary: 'Directory layout of the Zera repository and each subsystem.',
    sources: [{ file: 'Makefile', line: 1 }],
    sections: [
      {
        id: 'directories',
        title: 'Repository Layout',
        blocks: [
          {
            type: 'table',
            headers: ['Directory / File', 'Contents'],
            rows: [
              ['include/zera.h', 'Self-contained public C99 API for embedding Zera and writing native plugins.'],
              ['src/cli/', 'CLI entrypoint (`main.c`) and `--check` / `--json` editor diagnostic tooling (`zera_cli_check.c`).'],
              ['src/core/', 'NaN-boxed zeraValue, heap objects, BigInt, UTF-8 tables/codec, hash table, Arena, GC.'],
              ['src/compiler/', 'Scanner, Pratt parser, AST definitions, and bytecode compiler.'],
              ['src/bytecode/', 'Opcode enum and dynamic bytecode chunk writer.'],
              ['src/vm/', 'Stack VM, built-in functions, native collection methods, and module loader.'],
              ['src/debug/', 'Bytecode disassembler and rich source-context syntax/runtime error formatter.'],
              ['src/repl/', 'Interactive REPL loop with history and multi-line support.'],
              ['stdlib/', '12 standard library modules combining C primitives and Zera init.zera wrappers.'],
              ['tools/zpm/', 'Zera Package Manager CLI (zpm) implemented in Zera itself.'],
              ['wasm/', 'Emscripten build and JS WebAssembly API wrapper (zera_web.js / zera_web.wasm).'],
              ['tests/', 'Internal C subsystem tests, embedding C tests, language feature/error tests, stdlib tests, WASM tests.'],
            ],
          },
          {
            type: 'p',
            text: 'Official packages and editor extensions are maintained in separate organization repositories: https://github.com/zera-language/packages and https://github.com/zera-language/editors.',
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/grammar',
    category: 'intro',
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
fnDecl         -> "async"? "fn" IDENT "(" paramList? ")" (":" blockBody "end" | "=>" expr) ;
lambdaExpr     -> "async"? "fn" "(" paramList? ")" (":" blockBody "end" | "=>" expr) ;
awaitExpr      -> "await" expr ;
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
    slug: 'intro/keywords',
    category: 'intro',
    title: 'Keywords & Reserved Identifiers',
    summary: 'All 40 reserved keywords scanned in src/compiler/zera_scanner.c.',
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
    slug: 'intro/operators-precedence',
    category: 'intro',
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
];
