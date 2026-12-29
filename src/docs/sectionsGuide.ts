import type { DocPage } from './types';

export const guidePages: DocPage[] = [
  {
    slug: 'guide/variables',
    category: 'guide',
    title: 'Variables',
    summary: 'Declaring mutable variables, multiple declarations, and parallel assignment/swaps.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1065 }],
    sections: [
      {
        id: 'let-declarations',
        title: 'let Declarations & Multi-Declaration',
        blocks: [
          {
            type: 'p',
            text: 'Declare mutable variables with let. Omitting an initializer defaults the variable to Null. Multiple comma-separated variables can be declared or assigned simultaneously:',
          },
          {
            type: 'code',
            title: 'variables.zera',
            code: 'let x = 10\nlet empty\nlet a, b, c = 1, 2, 3\n\n# Parallel swap evaluated right-hand-side first\na, b = b, a\nprint(x, empty, a, b, c)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/constants',
    category: 'guide',
    title: 'Constants',
    summary: 'Immutable const bindings enforced at compile time and runtime.',
    sources: [{ file: 'src/compiler/zera_compiler.c', line: 448 }],
    sections: [
      {
        id: 'const-rules',
        title: 'const Declarations',
        blocks: [
          {
            type: 'p',
            text: 'Constants declared with const require an explicit initializer and cannot be reassigned, mutated via compound assignment (+=, ++), or redefined inside the same scope. Wildcard imports (from mod import *) also check const guards at runtime.',
          },
          {
            type: 'code',
            title: 'constants.zera',
            code: 'const MAX_RETRIES = 3\nconst HOST, PORT = "127.0.0.1", 8080\nprint(MAX_RETRIES, HOST, PORT)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/data-types',
    category: 'guide',
    title: 'Data Types',
    summary: 'Complete overview of Zera primitive and heap-allocated value types.',
    sources: [{ file: 'include/zera.h', line: 44 }, { file: 'src/vm/zera_builtins.c', line: 38 }],
    sections: [
      {
        id: 'type-system',
        title: 'Dynamic Runtime Types',
        blocks: [
          {
            type: 'table',
            headers: ['type(x) Name', 'Description', 'Example', 'Predicate'],
            rows: [
              ['Null', 'Singleton absence of value', 'Null', 'isNull(x)'],
              ['Bool', 'Boolean truth literal', 'True, False', 'isBool(x)'],
              ['Int', '48-bit inline signed integer or arbitrary-precision BigInt', '42, 0xFF, 10**50', 'isInt(x)'],
              ['Float', '64-bit IEEE-754 double precision', '3.14, 1e-5', 'isFloat(x)'],
              ['String', 'Immutable UTF-8 string', '"hello", `raw`', 'isString(x)'],
              ['Array', 'Mutable dynamic ordered list', '[1, "two", True]', 'isArray(x)'],
              ['Map', 'Insertion-ordered hash dictionary', '{"a": 1}', 'isMap(x)'],
              ['Range', 'Lazy arithmetic progression', '1..5, 0...10', 'isRange(x)'],
              ['Function', 'Closure, lambda, bound method, or native function', 'fn(x): return x end', 'isFunction(x) / isCallable(x)'],
              ['Class', 'User-defined or built-in class blueprint', 'class Vec2: end', 'isClass(x)'],
              ['Instance', 'Instantiated class object', 'new Vec2()', 'isInstance(x)'],
              ['Module', 'Imported module namespace', 'import math', 'isModule(x)'],
              ['Handle', 'Opaque native C resource handle with GC finalizer', 'fs.open(...).handle', 'isHandle(x)'],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/numbers',
    category: 'guide',
    title: 'Numbers',
    summary: 'Exact arbitrary-precision integers (Int + BigInt) and IEEE-754 Float behavior.',
    sources: [{ file: 'src/core/zera_bigint.c', line: 1 }, { file: 'include/zera.h', line: 70 }],
    sections: [
      {
        id: 'int-bigint-float',
        title: 'Int, BigInt & Float',
        blocks: [
          {
            type: 'p',
            text: 'Integers in [-140737488355328, 140737488355327] (48-bit signed range) are stored unboxed directly inside the 64-bit NaN-boxed zeraValue. When any integer literal or calculation exceeds that range, Zera seamlessly promotes it to an arbitrary-precision base-10^9 BigInt and normalizes results back when small.',
          },
          {
            type: 'p',
            text: 'Standard division (/) always yields a Float (like Python 3), whereas floor division (//) performs floor division toward negative infinity and modulo (%) returns a remainder with the sign of the divisor.',
          },
          {
            type: 'code',
            title: 'numbers.zera',
            code: 'let big = 100_000_000_000_000_000_000 + 42\nprint(big, type(big), isInt(big))\nprint(7 / 2, 7 // 2, -7 // 2, -7 % 3, 0xFF)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/strings',
    category: 'guide',
    title: 'Strings',
    summary: 'Immutable UTF-8 strings, escapes, interpolation, and backtick raw strings.',
    sources: [{ file: 'src/compiler/zera_scanner.c', line: 318 }, { file: 'src/vm/zera_methods.c', line: 1130 }],
    sections: [
      {
        id: 'string-literals',
        title: 'Escaped, Raw & Interpolated Strings',
        blocks: [
          {
            type: 'list',
            items: [
              'Double-quoted "..." strings support escapes (\\n, \\r, \\t, \\\\, \\", \\\', \\$, \\xHH, \\uXXXX, \\u{...}) and ${expr} interpolation.',
              'Single-quoted \'...\' strings support escapes without ${...} interpolation.',
              'Backtick `...` raw strings disable backslash escapes while preserving ${expr} interpolation.',
              'len(s) and indexing s[i] operate on UTF-8 Unicode codepoints rather than raw bytes.',
            ],
          },
          {
            type: 'code',
            title: 'strings.zera',
            code: 'let lang = "Zera"\nlet raw = `C:\\Users\\${lang}`\nlet uni = "مرحبا 🌍"\nprint(raw)\nprint(len(uni), uni[0], "zera".upper())',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/booleans',
    category: 'guide',
    title: 'Booleans & Truthiness',
    summary: 'True, False, logical operators, and truthiness evaluation rules.',
    sources: [{ file: 'src/core/zera_value.c', line: 120 }],
    sections: [
      {
        id: 'truthiness',
        title: 'Truthiness Semantics',
        blocks: [
          {
            type: 'p',
            text: 'The values False, Null, 0, 0.0, "" (empty string), [] (empty array), {} (empty map), an empty Range (count == 0), and BigInt(0) are falsy. Every other value is truthy.',
          },
          {
            type: 'code',
            title: 'booleans.zera',
            code: 'print(bool(Null), bool(0), bool(""), bool([]), bool({}))\nprint(bool(1), bool("a"), bool([0]), (False or "fallback"))',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/operators',
    category: 'guide',
    title: 'Operators',
    summary: 'Arithmetic, bitwise, comparison, logical, membership, update, and ternary operators.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 790 }],
    sections: [
      {
        id: 'operator-overview',
        title: 'Supported Operators',
        blocks: [
          {
            type: 'list',
            items: [
              'Arithmetic: +, -, *, /, // (floor div), % (modulo), ** (right-associative power)',
              'Bitwise (32-bit integer): &, |, ^, ~',
              'Bit Shifts (48-bit Int & BigInt): <<, >>',
              'Comparison & Equality: ==, != (strict type equality across distinct non-numeric types), <, <=, >, >=',
              'Logical & Conditional: and, or, !, cond ? thenExpr else elseExpr',
              'Membership & Type: item in container, obj instanceof Class',
              'Assignment & Update: =, +=, -=, *=, /=, //=, %=, **=, &=, |=, ^=, <<=, >>=, prefix/postfix ++ and --',
              'Ranges: a..b (inclusive), a...b (exclusive)',
            ],
          },
          {
            type: 'code',
            title: 'operators.zera',
            code: 'let n = 5\nprint(++n, n++)\nprint((n > 5) ? "big" else "small")\nprint("er" in "Zera", (1 & 3) | 4)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/expressions',
    category: 'guide',
    title: 'Expressions',
    summary: 'Expression evaluation order, short-circuiting, ternary ? else, and indexing.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 500 }],
    sections: [
      {
        id: 'expression-rules',
        title: 'Evaluation Semantics',
        blocks: [
          {
            type: 'p',
            text: 'Expressions evaluate left-to-right. Logical and / or short-circuit and return the deciding operand value rather than coercing to Bool. Ternary expressions use ? and the keyword else: condition ? whenTrue else whenFalse.',
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/statements',
    category: 'guide',
    title: 'Statements & Blocks',
    summary: 'Statement forms, explicit : ... end blocks, and line-oriented structure.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1550 }],
    sections: [
      {
        id: 'block-syntax',
        title: 'Explicit Block Syntax',
        blocks: [
          {
            type: 'p',
            text: 'Zera uses : to open a block and end to close it. Standalone lexical scopes can also be opened directly with : ... end.',
          },
          {
            type: 'code',
            title: 'blocks.zera',
            code: 'let x = "outer"\n:\n    let x = "inner"\n    print(x)\nend\nprint(x)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/conditions',
    category: 'guide',
    title: 'Conditions & Match',
    summary: 'if / elif / else if / else branching and structured match / case / default statements.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1110 }, { file: 'src/compiler/zera_parser.c', line: 1200 }],
    sections: [
      {
        id: 'if-and-match',
        title: 'if / elif / else and match',
        blocks: [
          {
            type: 'p',
            text: 'Zera supports both elif and else if inside conditionals. match statements evaluate the subject expression once, compare patterns using == without automatic fallthrough, allow multi-pattern cases (case a, b:), allow empty case bodies that exit cleanly, and support an optional final default: clause.',
          },
          {
            type: 'code',
            title: 'conditions.zera',
            code: 'fn grade(score):\n    if score >= 90: return "A"\n    elif score >= 75: return "B"\n    else: return "C" end\nend\n\nfn handle(cmd):\n    match cmd:\n        case "start", "run":\n            return "running"\n        case "noop":\n        default:\n            return "idle"\n    end\nend\nprint(grade(92), handle("run"), handle("other"))',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/loops',
    category: 'guide',
    title: 'Loops',
    summary: 'while, do ... while, for ... in loops, break, and continue.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1150 }],
    sections: [
      {
        id: 'loop-forms',
        title: 'while, do-while & for-in',
        blocks: [
          {
            type: 'p',
            text: 'for loops support 1 or 2 loop variables over Ranges, Arrays, Maps (key or key, value), and UTF-8 Strings ([index,] char). In do: ... while (cond), continue jumps directly to the post-body condition.',
          },
          {
            type: 'code',
            title: 'loops.zera',
            code: 'let sum = 0\nfor i in 1..5:\n    if i == 3: continue end\n    sum += i\nend\n\nlet items = []\nfor k, v in {"x": 10, "y": 20}:\n    items.append("${k}=${v}")\nend\n\nlet n = 0\ndo:\n    n++\nwhile (n < 3)\nprint(sum, items, n)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/functions',
    category: 'guide',
    title: 'Functions & Arrow Lambdas',
    summary: 'Named fn declarations, anonymous function expressions, concise => lambdas, recursion, and first-class callables.',
    sources: [{ file: 'src/compiler/zera_compiler.c', line: 1005 }, { file: 'src/compiler/zera_parser.c', line: 718 }],
    sections: [
      {
        id: 'fn-and-lambda',
        title: 'Named Functions, Anonymous Expressions & Arrow Lambdas',
        blocks: [
          {
            type: 'p',
            text: 'Zera distinguishes multi-line anonymous function expressions (`fn(x): ... end`, formatted as `<anonymous function>`) from single-expression arrow lambdas (`fn(x) => expr`, formatted as `<lambda>`). Named functions and class methods also support the `=> expr` shorthand (`fn triple(x) => x * 3`, formatted as `<function triple>`).',
          },
          {
            type: 'code',
            title: 'functions.zera',
            code: 'fn applyTwice(f, x) => f(f(x))\n\nlet anon = fn(v): return v + 1 end\nlet dbl = fn(v) => v * 2\n\nprint(applyTwice(anon, 10), applyTwice(dbl, 3))\nprint(applyTwice, anon, dbl)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/parameters',
    category: 'guide',
    title: 'Parameters (Defaults & Rest)',
    summary: 'Required parameters, left-to-right default expressions, and trailing ...rest arrays.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 705 }, { file: 'src/compiler/zera_compiler.c', line: 980 }],
    sections: [
      {
        id: 'defaults-and-rest',
        title: 'Default Values & ...rest',
        blocks: [
          {
            type: 'p',
            text: 'Default parameter expressions are evaluated at call time only when the corresponding argument is omitted, and later defaults may reference earlier parameters. A trailing ...rest parameter collects any extra arguments into an Array.',
          },
          {
            type: 'code',
            title: 'params.zera',
            code: 'fn formatLine(prefix = "[", suffix = "]", ...items):\n    return prefix + items.join(", ") + suffix\nend\n\nprint(formatLine("<", ">", "a", "b", "c"))\nprint(formatLine())',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/return-values',
    category: 'guide',
    title: 'Return Values',
    summary: 'Implicit Null returns, early return, and interaction with finally.',
    sources: [{ file: 'src/compiler/zera_compiler.c', line: 1640 }],
    sections: [
      {
        id: 'returns',
        title: 'Returning from Functions & Initializers',
        blocks: [
          {
            type: 'p',
            text: 'Functions without an explicit return value implicitly return Null. Executing return inside a try block evaluates the return expression first, runs any enclosing finally cleanup blocks, and then returns the saved value. Bare return; inside init() is permitted for early exit, whereas returning a value from init() is a compile error.',
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/closures',
    category: 'guide',
    title: 'Closures',
    summary: 'Lexical upvalue capture, per-iteration for-loop bindings, and upvalue closing.',
    sources: [{ file: 'src/vm/zera_vm.c', line: 472 }],
    sections: [
      {
        id: 'lexical-capture',
        title: 'Upvalues & Loop Closures',
        blocks: [
          {
            type: 'p',
            text: 'Inner functions capture enclosing locals by reference via zeraObjUpvalue. When stack frames unwind or scopes exit, OP_CLOSE_UPVALUE moves captured values onto the heap. for ... in opens a fresh lexical scope per iteration so lambdas inside loops capture distinct iteration variables.',
          },
          {
            type: 'code',
            title: 'closures.zera',
            code: 'let fns = []\nfor i in 1..3:\n    fns.append(fn(): return i * 10 end)\nend\nprint(fns[0](), fns[1](), fns[2]())',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/structs',
    category: 'guide',
    title: 'Structs & Structured Data',
    summary: 'How structured records are represented in Zera using Classes and Maps.',
    sources: [{ file: 'src/compiler/zera_ast.h', line: 1 }],
    sections: [
      {
        id: 'no-struct-keyword',
        title: 'Classes & Maps Instead of a Separate struct Keyword',
        blocks: [
          {
            type: 'p',
            text: 'Zera does not have a separate struct keyword. Use class declarations with typed or default-initialized fields for structured records with methods and visibility control, or Map literals ({...}) for lightweight key-value records.',
          },
          {
            type: 'code',
            title: 'record.zera',
            code: 'class Point:\n    x = 0\n    y = 0\n    init(x = 0, y = 0):\n        self.x = x\n        self.y = y\n    end\nend\n\nlet p = new Point(3, 4)\nprint(p.x, p.y)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/classes',
    category: 'guide',
    title: 'Classes & Visibility',
    summary: 'Class declarations, field defaults, init constructors, and public/protected/private modifiers.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1310 }, { file: 'src/vm/zera_vm.c', line: 315 }],
    sections: [
      {
        id: 'classes-visibility',
        title: 'Visibility Modifiers & Field Initializers',
        blocks: [
          {
            type: 'p',
            text: 'Class members default to public. Prefixing fields or methods with protected restricts access to the declaring class and its subclasses; private restricts access strictly to methods owned by the declaring class. Violations throw AccessError at runtime.',
          },
          {
            type: 'code',
            title: 'classes.zera',
            code: 'class Counter:\n    private value = 0\n    init(start = 0): self.value = start end\n    inc(step = 1):\n        self.value += step\n        return self.value\n    end\nend\n\nlet c = new Counter(10)\nprint(c.inc(5))',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/objects',
    category: 'guide',
    title: 'Objects & Instantiation',
    summary: 'Creating instances with new, field initialization order, and init() constructors.',
    sources: [{ file: 'src/vm/zera_vm.c', line: 365 }],
    sections: [
      {
        id: 'instantiation',
        title: 'Instantiation Lifecycle',
        blocks: [
          {
            type: 'p',
            text: 'Calling new Class(args...) verifies the target is a Class, creates a zeraObjInstance, runs declared field initializers in declaration order (including inherited fields), and invokes init(args...) if defined—always returning the new instance.',
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/methods',
    category: 'guide',
    title: 'Methods',
    summary: 'Instance methods, bound methods, and self binding.',
    sources: [{ file: 'src/vm/zera_vm.c', line: 415 }],
    sections: [
      {
        id: 'bound-methods',
        title: 'Method Dispatch & Bound References',
        blocks: [
          {
            type: 'p',
            text: 'Inside methods, self binds to the receiver instance. Reading obj.method without calling it returns a bound method object whose receiver stays attached when invoked later.',
          },
          {
            type: 'code',
            title: 'methods.zera',
            code: 'class Greeter:\n    init(prefix): self.prefix = prefix end\n    greet(name): return "${self.prefix}, ${name}!" end\nend\n\nlet g = new Greeter("Hello")\nlet fnRef = g.greet\nprint(fnRef("Zera"), g.greet("World"))',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/inheritance',
    category: 'guide',
    title: 'Inheritance',
    summary: 'Single inheritance with of, super calls, instanceof, and inherited visibility.',
    sources: [{ file: 'src/vm/zera_vm.c', line: 1625 }],
    sections: [
      {
        id: 'subclassing',
        title: 'class Sub of Base',
        blocks: [
          {
            type: 'p',
            text: 'Subclasses inherit all fields, methods, member visibility metadata, and exception status (isException) from their superclass. Use super.method(...) to call an overridden superclass method.',
          },
          {
            type: 'code',
            title: 'inheritance.zera',
            code: 'class Animal:\n    init(name): self.name = name end\n    speak(): return "${self.name} makes a sound" end\nend\n\nclass Dog of Animal:\n    speak(): return super.speak() + " (woof)" end\nend\n\nlet d = new Dog("Rex")\nprint(d.speak(), d instanceof Animal)',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/modules',
    category: 'guide',
    title: 'Modules, Libraries & Packages',
    summary: 'Module caching, isolated scopes, lookup order for stdlib/packages, and loading dynamic C libraries.',
    sources: [{ file: 'src/vm/zera_module.c', line: 1 }],
    sections: [
      {
        id: 'module-resolution',
        title: 'Resolution Order & Scope Isolation',
        blocks: [
          {
            type: 'p',
            text: 'Each module executes once upon first import, caches its zeraObjModule in vm->modules by canonical path or bare name, and keeps its exports and consts tables isolated from callers. Circular imports are detected via importStack and throw ImportError.',
          },
          {
            type: 'table',
            headers: ['Import Style', 'Resolution Order & Behavior'],
            rows: [
              ['Bare name (`import math` / `import raylib`)', '1) Built-in stdlib (`ZERA_STDLIB_PATH` / `stdlib/<name>/init.zera`), 2) Local `./zera_packages/<name>` (walking up parent directories), 3) Global `ZERA_PACKAGES_PATH` / `<exe>/packages/<name>`. Supports both `init.zera` and compiled shared plugins.'],
              ['Relative file with `.zera` (`import "./utils.zera"`)', 'Resolves relative to the importing script directory (or CWD in REPL/eval) and runs the Zera module once.'],
              ['Relative file without extension (`import "./mymath"`)', 'Checks `./mymath.zera` first; if not found, automatically checks `./mymath.dll` (Windows), `./mymath.so` (Linux), or `./mymath.dylib` (macOS) and invokes `zera_plugin_init`.'],
              ['Explicit shared library (`import "./mymath.dll"`)', 'Loads the native shared library directly via LoadLibraryExW / dlopen and exports symbols registered by `zera_plugin_init`.'],
            ],
          },
          {
            type: 'p',
            text: 'Names beginning with `_` (such as internal native bindings `_math` or private helpers `_state`) are skipped automatically by `from mod import *`.',
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/imports',
    category: 'guide',
    title: 'Imports',
    summary: 'Syntax forms for stdlib modules, local files, dynamic libraries, aliases, and selective bindings.',
    sources: [{ file: 'src/compiler/zera_parser.c', line: 1475 }],
    sections: [
      {
        id: 'import-forms',
        title: 'Supported Import Forms',
        blocks: [
          {
            type: 'code',
            title: 'imports.zera',
            code: 'import math\nimport random as rng\nfrom path import join, baseName\nfrom json import { encode, decode } as { toJson, fromJson }\n\nprint(math.gcd(12, 8), baseName("/a/b.zera"), toJson([1, 2]))',
            runnable: true,
          },
          {
            type: 'code',
            title: 'file_and_plugin_imports.zera',
            language: 'zera',
            code: '# Local Zera files\nimport "./helpers.zera" as helpers\nfrom "../shared/config" import VERSION\n\n# Compiled native dynamic libraries (.dll / .so / .dylib)\nimport "./mymath" as mathlib\nimport "./_native.dll" as raw_plugin',
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/async-event-loop',
    category: 'guide',
    title: 'Async / Await & Event Loop',
    summary: 'Cooperative fiber tasks, Event Loop scheduling, timers, futures, cancellation, and error hooks.',
    sources: [{ file: 'src/vm/zera_eventLoop.c', line: 1 }, { file: 'stdlib/asyncio/asyncio.c', line: 1 }],
    sections: [
      {
        id: 'async-tasks',
        title: 'Async Functions, Lambdas & Combinators',
        blocks: [
          {
            type: 'p',
            text: 'Marking a function, method, or arrow lambda with `async` causes calls to return a suspended/pending fiber Task (`<task ...>`). Use `await` inside async contexts and `asyncio.run(...)` at the top level to drive the Event Loop until Tasks, Futures, and timers (`timeOut`, `interval`, `clearTimer`) complete.',
          },
          {
            type: 'code',
            title: 'async_pipeline.zera',
            code: 'import asyncio\n\nasync fn fetchPart(id, ms):\n    await asyncio.sleep(ms)\n    return id * 10\nend\n\nasync fn main():\n    let fast = async fn(x) => await fetchPart(x, 2)\n    let res = await asyncio.gather([fast(1), fast(2), fetchPart(3, 1)])\n    print(res)\nend\n\nasyncio.run(main())',
            runnable: true,
          },
        ],
      },
      {
        id: 'cancellation-and-errors',
        title: 'Timeouts, Cancellation & Unhandled Errors',
        blocks: [
          {
            type: 'p',
            text: 'Use `task.cancel()` (raises `CancelledError` inside the suspended task so `finally` cleanup runs) or `asyncio.withTimeout(task, ms)` (raises `TimeoutError`). Unhandled background failures are reported automatically or routed to `asyncio.onError(fn(err, task) => ...)`.',
          },
          {
            type: 'code',
            title: 'async_timeout.zera',
            code: 'import asyncio\n\nasync fn slowJob():\n    try:\n        await asyncio.sleep(500)\n    finally:\n        print("cleaned up")\n    end\nend\n\nasyncio.run(async fn():\n    try:\n        await asyncio.withTimeout(slowJob(), 5)\n    catch e of TimeoutError:\n        print(e.type)\n    end\nend())',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/error-handling',
    category: 'guide',
    title: 'Error Handling',
    summary: 'try / catch / finally, typed catch filters, custom exceptions, and exception location metadata.',
    sources: [{ file: 'src/debug/zera_error.c', line: 298 }, { file: 'src/compiler/zera_compiler.c', line: 1180 }],
    sections: [
      {
        id: 'try-catch-finally',
        title: 'Exceptions & Deterministic Cleanup',
        blocks: [
          {
            type: 'p',
            text: 'Use try ... catch [var] [of ErrorClass]: ... finally: ... end to handle errors cleanly. Any subclass of Exception automatically populates public properties `type`, `message`, `stack`, `file`, `source`, `line`, `column`, and `length` when thrown.',
          },
          {
            type: 'code',
            title: 'exceptions.zera',
            code: 'try:\n    throw new ValueError("bad input")\ncatch e of TypeError:\n    print("type:", e.message)\ncatch e of ValueError:\n    print(e.type, e.message, "at line", e.line)\nfinally:\n    print("cleanup complete")\nend',
            runnable: true,
          },
        ],
      },
    ],
  },
  {
    slug: 'guide/scope-and-lifetime',
    category: 'guide',
    title: 'Scope & Lifetime',
    summary: 'Lexical block scoping, module vs global fallback, and GC object lifetime.',
    sources: [{ file: 'src/compiler/zera_compiler.c', line: 418 }, { file: 'src/core/zera_memory.c', line: 245 }],
    sections: [
      {
        id: 'scoping',
        title: 'Lexical Block Scope & GC Lifetime',
        blocks: [
          {
            type: 'p',
            text: 'Local variables declared inside functions, blocks, if branches, catch clauses, or loops live only for that block scope unless captured by a closure (upvalue), in which case they survive on the heap as long as the closure remains reachable by the mark-sweep garbage collector.',
          },
        ],
      },
    ],
  },
];
