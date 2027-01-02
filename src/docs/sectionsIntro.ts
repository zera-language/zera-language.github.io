import type { DocPage } from './types';

export const introPages: DocPage[] = [
  {
    slug: 'intro/what-is-zera',
    category: 'intro',
    title: 'What is Zera?',
    summary: 'A practical overview of Zera and the kinds of programs you can build with it.',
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
              'For local development, use an official Zera binary distribution (proprietary core binaries with open-source planned when stable; packages and editors are open source).',
              'Create a file such as hello.zera, run it with the zera CLI, and continue with Running Programs & CLI for supported commands.',
            ],
          },
          {
            type: 'callout',
            title: 'Distribution & Licensing',
            text: 'Zera Core binaries and the browser WebAssembly Playground are available to use under the Zera license while core source remains closed until full stability. Official binary distributions bundle the `zera.h` C header and shared/import libraries so C/C++ embedding and open-source `zpm` native packages work out of the box.',
          },
        ],
      },
      {
        id: 'overview',
        title: 'Overview',
        blocks: [
          {
            type: 'p',
            text: 'Zera is a dynamically typed programming language for readable scripts, reusable modules, and small applications. You can run programs from the command line, experiment in the browser Playground, extend Zera with open-source packages (`zera-language/packages`), or integrate Zera into a C/C++ host using the distributed public C ABI (`zera.h` and shared/import libraries).',
          },
          {
            type: 'callout',
            title: 'A predictable programming model',
            text: 'Programs are organized around explicit values, functions, modules, and errors. The language keeps the syntax compact while making important behavior visible in the code you write.',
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
              'Exact integer arithmetic with arbitrary-precision integers, floating-point values, and predictable numeric operators.',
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
              'Portability: Zera is designed to run on Windows, Linux, macOS, and WebAssembly when a matching distribution is available.',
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
    sections: [
      {
        id: 'goals',
        title: 'Primary Goals',
        blocks: [
          {
            type: 'list',
            items: [
              'Embeddable Scripting: Provide a public C ABI for creating a runtime, executing source, exchanging values, and registering native modules.',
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
    title: 'How Zera Runs a Program',
    summary: 'The user-visible path from a .zera file to program output and errors.',
    sections: [
      {
        id: 'pipeline',
        title: 'From source file to result',
        blocks: [
          {
            type: 'p',
            text: 'When you run a Zera program, the language reads the source, checks its syntax, evaluates the program, and reports output or errors. You only need the documented language rules to write and debug a program.',
          },
          {
            type: 'table',
            headers: ['Stage', 'What you can observe'],
            rows: [
              ['1. Read the source', 'Zera recognizes keywords, expressions, blocks, strings, comments, and modules.'],
              ['2. Check the program', 'Invalid syntax and unsupported operations are reported with useful error information.'],
              ['3. Evaluate the program', 'Functions, values, modules, asynchronous tasks, and standard-library calls perform their documented behavior.'],
              ['4. Produce a result', 'Your program writes output or raises an error that can be handled with try/catch/finally.'],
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
    sections: [
      {
        id: 'native-build',
        title: 'Current availability & licensing',
        blocks: [
          {
            type: 'p',
            text: 'Zera Core binaries are closed-source while the core stabilizes (open-source planned when stable), and official releases are published at https://github.com/zera-language/zera/releases and on the website Download page (/download). You can also try Zera instantly in the browser WebAssembly Playground without installing anything.',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'Open the Playground\n\n# Or with an installed Zera binary distribution:\nzera hello.zera',
          },
          {
            type: 'p',
            text: 'Local installations include the `zera` runtime, `zpm`, the standard library, the public `zera.h` header (`include`), and the shared/import libraries (`zera.dll`, `libzera.dll.a`, `libzera.so`, `libzera.dylib`) needed for C/C++ embedding and native packages. Packages (`zera-language/packages`) and editor extensions (`zera-language/editors`) remain open source.',
          },
        ],
      },
      {
        id: 'playground-and-packages',
        title: 'Playground and packages',
        blocks: [
          {
            type: 'p',
            text: 'The Playground is the supported no-install way to experiment today. Package installation is documented separately in the zpm guides and depends on having the local zera and zpm distribution available; this page does not present a package as a replacement for installing the language runtime.',
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/first-program',
    category: 'intro',
    title: 'First Program',
    summary: 'Write and run a small Zera script, then build on it with variables and functions.',
    sections: [
      {
        id: 'hello-world',
        title: 'Start with one line',
        blocks: [
          {
            type: 'p',
            text: 'A Zera program can start with a single statement. Save this as hello.zera, or run it directly in the Playground:',
          },
          {
            type: 'code',
            title: 'greet.zera',
            code: 'print("Hello, Zera!")',
            runnable: true,
          },
          {
            type: 'p',
            text: 'print displays the text between the parentheses. Once this works, add a value and a function so you can see how programs grow step by step.',
          },
          {
            type: 'code',
            title: 'greet.zera',
            code: 'let name = "Zera"\n\nfn greet(person):\n    return "Hello, ${person}!"\nend\n\nprint(greet(name))',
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

    sections: [
      {
        id: 'cli-usage',
        title: 'CLI Options',
        blocks: [
          {
            type: 'code',
            title: 'zera --help',
            language: 'text',
            code: 'Usage: zera [options] [script.zera [args...]]\n\nOptions:\n  -c, --check           Parse without executing (syntax check)\n  --json                Emit structured JSON diagnostics array to stdout\n  -e, --eval code       Evaluate inline Zera source code and exit\n  -v, --version         Show Zera version and exit\n  -h, --help            Show this help message and exit',
          },
        ],
      },
      {
        id: 'exit-codes',
        title: 'Exit Codes',
        blocks: [
          {
            type: 'table',
            headers: ['Code', 'Condition'],
            rows: [
              ['0', 'Program succeeded without uncaught errors'],
              ['64', 'Invalid CLI flags or missing argument'],
              ['65', 'Lexical, syntax, or compile-time semantic error'],
              ['70', 'Uncaught runtime exception or file read error'],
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
    summary: 'A user-focused map of the files you commonly create in a Zera project.',
    sections: [
      {
        id: 'directories',
        title: 'Repository Layout',
        blocks: [
          {
            type: 'table',
            headers: ['Directory / File', 'Contents'],
            rows: [
              ['hello.zera', 'A Zera source file that you can run from the CLI or in the Playground.'],
              ['zera.json', 'The project manifest created by zpm init.'],
              ['zera_packages/', 'Local packages installed for the current project.'],
              ['init.zera', 'The entry module for a pure Zera package.'],
              ['src/', 'Optional native package sources when a package explicitly uses the native type.'],
              ['README.md', 'Project notes and usage instructions for your own application or package.'],
            ],
          },
          {
            type: 'p',
            text: 'Keep generated build output and private toolchain files out of a project repository unless your distribution explicitly asks for them.',
          },
        ],
      },
    ],
  },
  {
    slug: 'intro/grammar',
    category: 'intro',
    title: 'Complete Grammar',
    summary: 'A formal EBNF summary of the syntax used by Zera programs.',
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
    summary: 'All reserved keywords and identifiers available in the language.',
    sections: [
      {
        id: 'keywords-table',
        title: 'Keyword Reference',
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
    summary: 'Operator binding levels from assignment to primary expressions.',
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
