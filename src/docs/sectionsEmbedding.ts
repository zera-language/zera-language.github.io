import type { DocPage } from './types';

export const embeddingPages: DocPage[] = [
  {
    slug: 'embedding/setup-and-toolchain',
    category: 'embedding',
    title: '1. Setup, Linking & C ABI',
    summary: 'Chapter 1 — Embed Zera in C, C++, or any C-ABI host, understand shared vs static linking, and choose the right integration path.',
    sections: [
      {
        id: 'integration-paths',
        title: 'Step 1 — Choose Your Integration Model',
        blocks: [
          {
            type: 'p',
            text: 'Zera exposes its embedding and plugin ABI through one public C header with C linkage. Any language capable of calling a standard C shared library (C, C++, Zig via `@cImport`, or Rust via `extern "C"`) can host Zera or build a native extension for it.',
          },
          {
            type: 'table',
            headers: ['Model', 'Who Owns main()', 'Best For', 'Primary APIs'],
            rows: [
              ['Host Embedding', 'Your C / C++ app', 'Scripting engines, game/app modding, sandboxed rule runners', 'zera_newVM, zera_interpret, zera_callGlobal'],
              ['Host Builtins & C Modules', 'Your C / C++ app', 'Exposing host-only APIs (`import game`, global hooks) to embedded scripts', 'zera_defineBuiltin, zera_registerCModule, zera_moduleExportEntries'],
              ['Standalone Dynamic Library', 'zera CLI', 'Fast native `.dll` / `.so` / `.dylib` libraries imported directly via `import "./lib"`', 'ZERA_EXPORT zera_plugin_init, zera_valHandle'],
              ['zpm Native Package', 'zera CLI + zpm', 'Distributable cross-platform addons with `Makefile`, `init.zera` wrappers, and semver', 'zpm create --type native, zpm.json'],
            ],
          },
          {
            type: 'list',
            items: [
              'Each runtime is represented by an opaque `zeraVM*`, so a host can create independent runtimes and keep their state separate.',
              'The public `zeraValue` API lets a host create, inspect, and pass numbers, strings, arrays, maps, ranges, functions, and handles without depending on private layouts.',
              'Use the linker and compiler settings required by the Zera distribution you received; this documentation does not prescribe a private build configuration.',
            ],
          },
        ],
      },
      {
        id: 'build-zera-shared',
        title: 'Step 2 — Obtain the host library',
        blocks: [
          {
            type: 'p',
            text: 'C embedding and native packages do not require access to Zera Core implementation source code. Each native Zera distribution bundles the public C header (`zera.h` inside its `include` folder) alongside the runtime shared/import library (`zera.dll` + `libzera.dll.a` on Windows, `libzera.so` on Linux, `libzera.dylib` on macOS). The website currently provides the WebAssembly Playground for browser trials.',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# Use the paths supplied by your Zera distribution\n<compiler> -I<zera-include> <host-source> -L<zera-lib> -lzera\n\n# Link the resulting host application with the runtime library',
          },
        ],
      },
      {
        id: 'compile-link-hosts',
        title: 'Step 3 — Compile & Link Host Applications (C, C++, Zig)',
        blocks: [
          {
            type: 'code',
            title: 'Windows (MinGW GCC)',
            language: 'bash',
            code: '<compiler> -I<zera-include> app.c -o app -L<zera-lib> -lzera\n./app',
          },
          {
            type: 'code',
            title: 'Windows (MSVC cl.exe)',
            language: 'bash',
            code: '<msvc-compiler> /I<zera-include> app.c /Fe:app.exe /link /LIBPATH:<zera-lib> zera.lib',
          },
          {
            type: 'code',
            title: 'Linux (GCC / Clang)',
            language: 'bash',
            code: '<compiler> -I<zera-include> app.c -o app -L<zera-lib> -lzera\n./app',
          },
          {
            type: 'code',
            title: 'macOS (Clang)',
            language: 'bash',
            code: '<compiler> -I<zera-include> app.c -o app -L<zera-lib> -lzera\n./app',
          },
          {
            type: 'code',
            title: 'C++17 Host (g++ / clang++)',
            language: 'bash',
            code: '<cxx-compiler> -I<zera-include> app.cpp -o app -L<zera-lib> -lzera',
          },
          {
            type: 'code',
            title: 'C-ABI Toolchain (zig cc)',
            language: 'bash',
            code: 'zig cc -I<zera-include> app.c -o app -L<zera-lib> -lzera',
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/vm-and-execution',
    category: 'embedding',
    title: '2. VM Lifecycle & Execution',
    summary: 'Chapter 2 — Initialize zeraVM, configure module roots and CLI args, execute scripts, and invoke Zera functions from C or C++.',
    sections: [
      {
        id: 'vm-lifecycle',
        title: 'Step 1 — Create, Configure, Run & Destroy a VM',
        blocks: [
          {
            type: 'p',
            text: 'Follow a consistent initialization order: allocate the VM with `zera_newVM()`, set optional search paths (`zera_setStdlibDir`, `zera_setPackagesDir`), pass CLI arguments (`zera_setArgs`) and debug flags (`zera_setDebugFlags`), bind built-in standard library modules (`zera_registerStdModules`), execute code, and release everything with `zera_freeVM()`.',
          },
          {
            type: 'code',
            title: 'lifecycle.c',
            language: 'c',
            code: `#include <stdio.h>
#include "zera.h"

int main(int argc, const char** argv) {
    zeraVM* vm = zera_newVM();
    if (vm == NULL) return 1;

    zera_setStdlibDir(vm, "stdlib");
    zera_setPackagesDir(vm, "zera_packages");
    zera_setArgs(vm, argc, argv);
    zera_setDebugFlags(vm, false, false, false, false);
    zera_registerStdModules(vm);

    zeraResult st = zera_interpret(vm, "<host>",
        "import math\n"
        "fn square(n): return math.pow(n, 2) end\n");

    if (st == ZERA_SUCCESS) {
        zeraValue arg = zera_valInt(vm, 9);
        zeraValue out = zera_valNull();
        if (zera_callGlobal(vm, "square", 1, &arg, &out)) {
            printf("9^2 = %.0f\\n", zera_asNumber(out));
        }
    }

    zera_freeVM(vm);
    return st == ZERA_SUCCESS ? 0 : 1;
}`,
          },
        ],
      },
      {
        id: 'execution-and-callbacks',
        title: 'Step 2 — Globals, Scripts & First-Class Callables',
        blocks: [
          {
            type: 'table',
            headers: ['Function', 'Purpose'],
            rows: [
              ['zera_interpret(vm, sourceName, source)', 'Compiles and executes inline UTF-8 source; returns ZERA_SUCCESS, ZERA_COMPILE_ERROR, or ZERA_RUNTIME_ERROR.'],
              ['zera_interpretFile(vm, path)', 'Reads a UTF-8 `.zera` script file from disk and executes it inside `vm`.'],
              ['zera_setGlobal / zera_getGlobal', 'Writes or reads top-level variables in `vm` (`zera_getGlobal` returns `false` if undefined).'],
              ['zera_callGlobal(vm, name, argc, argv, &out)', 'Looks up a global Zera callable by name and invokes it; returns `false` if missing or if an exception occurs.'],
              ['zera_callFromC(vm, fnVal, argc, argv, &out)', 'Invokes any closure, lambda, or bound method validated with `zera_isCallable(fnVal)`.'],
              ['zera_repl(vm)', 'Starts Zera interactive REPL loop against `stdin` / `stdout`.'],
            ],
          },
          {
            type: 'code',
            title: 'callbacks_from_c.c',
            language: 'c',
            code: `/* Script defined: let onTick = fn(dt): return dt * 2.0 end */
zeraValue cb = zera_valNull();
if (zera_getGlobal(vm, "onTick", &cb) && zera_isCallable(cb)) {
    zeraValue dt = zera_valFloat(0.016);
    zeraValue res = zera_valNull();
    if (zera_callFromC(vm, cb, 1, &dt, &res)) {
        printf("Result: %.4f\\n", zera_asNumber(res));
    }
}`,
          },
        ],
      },
      {
        id: 'cpp-raii-wrapper',
        title: 'Step 3 — Clean RAII Wrapper in C++17',
        blocks: [
          {
            type: 'code',
            title: 'zera_host.hpp',
            language: 'cpp',
            code: `#include <memory>
#include <stdexcept>
#include "zera.h"

struct ZeraVmDeleter {
    void operator()(zeraVM* vm) const noexcept { zera_freeVM(vm); }
};

using UniqueZeraVM = std::unique_ptr<zeraVM, ZeraVmDeleter>;

inline UniqueZeraVM make_zera_vm(const char* stdlibDir = "stdlib") {
    UniqueZeraVM vm(zera_newVM());
    if (!vm) throw std::runtime_error("Failed to create zeraVM");
    zera_setStdlibDir(vm.get(), stdlibDir);
    zera_registerStdModules(vm.get());
    return vm;
}`,
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/values-and-collections',
    category: 'embedding',
    title: '3. Values, Collections & Ranges',
    summary: 'Chapter 3 — Create, inspect, and mutate Numbers, BigInt, UTF-8 Strings, Arrays, Maps, and Ranges via zera.h.',
    sections: [
      {
        id: 'primitives-and-numbers',
        title: 'Step 1 — Numbers, Booleans & Safe Extraction',
        blocks: [
          {
            type: 'table',
            headers: ['Type', 'Constructors', 'Checkers & Readers'],
            rows: [
              ['Null / Bool', 'zera_valNull(), zera_valBool(b)', 'zera_isNull(v), zera_isBool(v), zera_asBool(v)'],
              ['Int / BigInt', 'zera_valInt(vm, i64), zera_valBigInt(vm, i64)', 'zera_isInt(v), zera_tryAsInt(v, &out), zera_asInt(v)'],
              ['Float / Number', 'zera_valFloat(f), zera_valNumber(n)', 'zera_isFloat(v), zera_isNumber(v), zera_asFloat(v), zera_asNumber(v)'],
            ],
          },
          {
            type: 'callout',
            title: 'Exact integer values',
            text: 'Use `zera_valInt` or `zera_valBigInt` to create integer values. Use `zera_tryAsInt` when your host needs to check whether a value fits the requested native integer type before reading it.',
          },
        ],
      },
      {
        id: 'strings-api',
        title: 'Step 2 — Working with UTF-8 Strings',
        blocks: [
          {
            type: 'code',
            title: 'strings_host.c',
            language: 'c',
            code: `/* Both constructors validate UTF-8 input. */
zeraValue a = zera_valCString(vm, "مرحبا");
zera_push(vm, a);
zeraValue b = zera_valString(vm, " Zera", 5);
zera_push(vm, b);

int bytes = zera_stringLength(a);      /* 10 UTF-8 bytes */
int chars = zera_stringUtf8Length(a);  /* 5 Unicode codepoints */
bool same = zera_stringEquals(a, b);   /* false */

zeraValue joined = zera_stringConcat(vm, a, b);
printf("%s (%d bytes, %d chars)\\n",
       zera_asCString(joined),
       zera_stringLength(joined),
       zera_stringUtf8Length(joined));

zera_pop(vm);
zera_pop(vm);`,
          },
        ],
      },
      {
        id: 'arrays-maps-ranges',
        title: 'Step 3 — Mutating Arrays, Maps & Ranges',
        blocks: [
          {
            type: 'code',
            title: 'collections_host.c',
            language: 'c',
            code: `/* 1. Arrays: append, length, get, pop, clear */
zeraValue arr = zera_valArray(vm);
zera_push(vm, arr);
zera_arrayAppend(vm, arr, zera_valInt(vm, 10));
zera_arrayAppend(vm, arr, zera_valInt(vm, 20));

zeraValue first = zera_arrayGet(arr, 0); /* 10 (returns Null if out of bounds) */
zeraValue popped = zera_valNull();
if (zera_arrayPop(arr, &popped)) { /* 20 */ }
int n = zera_arrayLength(arr);     /* 1 */
zera_arrayClear(arr);              /* length == 0 */
zera_pop(vm);

/* 2. Maps: string keys & arbitrary hashable zeraValue keys */
zeraValue map = zera_valMap(vm);
zera_push(vm, map);
zera_mapSetStr(vm, map, "port", zera_valInt(vm, 8080));
zera_mapSetVal(vm, map, zera_valInt(vm, 1), zera_valCString(vm, "one"));
if (zera_mapHasVal(map, zera_valInt(vm, 1))) {
    zeraValue v = zera_valNull();
    zera_mapGetVal(map, zera_valInt(vm, 1), &v);
}
zera_mapDeleteVal(map, zera_valInt(vm, 1));
zera_mapClearVal(map);
zera_pop(vm);

/* 3. Ranges: inclusive (..), exclusive (...), float ranges & toArray */
zeraValue rng = zera_valIntRange(vm, 1, 5, true);
zera_push(vm, rng);
int64_t count = zera_rangeLength(rng);        /* 5 */
zeraValue items = zera_rangeToArray(vm, rng); /* [1, 2, 3, 4, 5] */
zera_pop(vm);`,
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/modules-gc-and-errors',
    category: 'embedding',
    title: '4. Host Builtins, Handles & Errors',
    summary: 'Chapter 4 — Add global builtins and C modules, manage host handles, and raise typed exceptions through the public API.',
    sections: [
      {
        id: 'registering-builtins-and-modules',
        title: 'Step 1 — Add Global Builtins & Host C Modules',
        blocks: [
          {
            type: 'p',
            text: 'An embedded host can expose native functionality in two ways: global built-in functions via `zera_defineBuiltin()`, or namespaced modules via `zera_registerCModule()` that scripts import with `import <name>`. Every native callback follows `bool fn(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out)` (`arity >= 0` checks exact arity; `arity = -1` accepts variadic arguments).',
          },
          {
            type: 'code',
            title: 'host_modules.c',
            language: 'c',
            code: `static bool host_log(zeraVM* vm, int argc, zeraValue* args, zeraValue* out) {
    for (int i = 0; i < argc; i++) {
        zera_printValue(args[i]);
        if (i + 1 < argc) printf(" ");
    }
    printf("\\n");
    *out = zera_valNull();
    return true;
}

static bool host_div(zeraVM* vm, int argc, zeraValue* args, zeraValue* out) {
    (void)argc;
    if (!zera_isNumber(args[0]) || !zera_isNumber(args[1])) {
        return zera_throwError(vm, ZERA_ERR_TYPE, "div() expects two numbers.");
    }
    double denom = zera_asNumber(args[1]);
    if (denom == 0.0) {
        return zera_throwError(vm, ZERA_ERR_ZERO_DIVISION, "Division by zero.");
    }
    *out = zera_valFloat(zera_asNumber(args[0]) / denom);
    return true;
}

void register_host_apis(zeraVM* vm) {
    /* 1. Global variadic builtin callable without import */
    zera_defineBuiltin(vm, "hostLog", -1, host_log);

    /* 2. Namespaced module: import engine */
    zeraValue ver = zera_valInt(vm, 1);
    const zeraModuleEntry entries[] = {
        ZERA_MODULE_FN("div", host_div, 2),
        ZERA_MODULE_VAL("API_VERSION", ver),
    };
    zeraObjModule* mod = zera_registerCModule(vm, "engine", entries, 2);

    /* 3. Incremental exports (useful when building dynamic plugins or splitting init) */
    zera_moduleExportVal(vm, mod, "DEBUG", zera_valBool(false));
}`,
          },
        ],
      },
      {
        id: 'handles-and-gc',
        title: 'Step 2 — Native Handles and value lifetime',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              'Wrap host C/C++ pointers in `zera_valHandle(vm, ptr, "TagName", myFinalizer)`. When garbage-collected, the runtime calls `myFinalizer(vm, ptr)`.',
              'Validate handles with `zera_isHandle(val, "TagName")` and extract via `zera_asHandleData(val)`. Call `zera_closeHandleValue(vm, val)` when the host wants to release the associated native resource early.',
              'Keep temporary values protected according to the public lifetime rules of the distribution, and balance every `zera_push` with a matching `zera_pop`.',
              'If the host retains a `zeraValue` across callbacks, use `zera_pinValue`, `zera_getPinnedValue`, and `zera_unpinValue` as a handle to that value.',
            ],
          },
          {
            type: 'code',
            title: 'handles_gc.c',
            language: 'c',
            code: `static void box_free(zeraVM* vm, void* ptr) {
    (void)vm;
    free(ptr);
}

/* Allocate and wrap safely */
int* box = (int*)malloc(sizeof(int));
*box = 42;
zeraValue handle = zera_valHandle(vm, box, "HostBox", box_free);

/* Keep a value available while the host retains it */
int pinId = zera_pinValue(vm, handle);
assert(zera_isHandle(zera_getPinnedValue(vm, pinId), "HostBox"));
zera_unpinValue(vm, pinId);`,
          },
        ],
      },
      {
        id: 'error-kinds-table',
        title: 'Step 3 — Raising Typed Zera Exceptions (`zera_throwError`)',
        blocks: [
          {
            type: 'p',
            text: '`zera_throwError(vm, kind, fmt, ...)` constructs a real Zera exception with stack trace and always returns `false`, allowing native functions to exit cleanly with `return zera_throwError(...);`.',
          },
          {
            type: 'table',
            headers: ['zeraErrorKind Constant', 'Zera Exception Class'],
            rows: [
              ['ZERA_ERR_RUNTIME', 'RuntimeError'],
              ['ZERA_ERR_TYPE', 'TypeError'],
              ['ZERA_ERR_VALUE', 'ValueError'],
              ['ZERA_ERR_ZERO_DIVISION', 'ZeroDivisionError'],
              ['ZERA_ERR_INDEX', 'IndexError'],
              ['ZERA_ERR_KEY', 'KeyError'],
              ['ZERA_ERR_NAME', 'NameError'],
              ['ZERA_ERR_ATTRIBUTE', 'AttributeError'],
              ['ZERA_ERR_ACCESS', 'AccessError'],
              ['ZERA_ERR_IMPORT', 'ImportError'],
            ],
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/dynamic-libraries',
    category: 'embedding',
    title: '5. Dynamic Libraries (.dll / .so / .dylib)',
    summary: 'Chapter 5 — Build standalone dynamic libraries in C, C++, or Zig, and import and call them directly from Zera scripts without zpm.',
    sections: [
      {
        id: 'direct-dynamic-library',
        title: 'Step 1 — Write a Standalone Dynamic Library (C or C++)',
        blocks: [
          {
            type: 'p',
            text: 'Zera can load a compatible C, C++, or Zig shared library directly at runtime without creating a `zpm` package. The library uses the public C header, links against the runtime supplied with Zera, and exports `zera_plugin_init` to register its module functions.',
          },
          {
            type: 'code',
            title: 'mymath.c',
            language: 'c',
            code: `#include "zera.h"

static bool native_add(zeraVM* vm, int argc, zeraValue* args, zeraValue* out) {
    (void)argc;
    if (!zera_isNumber(args[0]) || !zera_isNumber(args[1])) {
        return zera_throwError(vm, ZERA_ERR_TYPE, "add() expects two numbers.");
    }
    if (zera_isFloat(args[0]) || zera_isFloat(args[1])) {
        *out = zera_valFloat(zera_asNumber(args[0]) + zera_asNumber(args[1]));
    } else {
        int64_t a = 0, b = 0;
        if (!zera_tryAsInt(args[0], &a) || !zera_tryAsInt(args[1], &b)) {
            *out = zera_valFloat(zera_asNumber(args[0]) + zera_asNumber(args[1]));
        } else {
            *out = zera_valInt(vm, a + b);
        }
    }
    return true;
}

ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod) {
    zeraValue ver = zera_valCString(vm, "1.0.0");
    zera_push(vm, ver);
    zera_moduleExportVal(vm, mod, "VERSION", ver);
    zera_pop(vm);

    const zeraModuleEntry entries[] = {
        ZERA_MODULE_FN("add", native_add, 2),
    };
    return zera_moduleExportEntries(vm, mod, entries, 1);
}`,
          },
          {
            type: 'p',
            text: 'If you author the plugin in C++, wrap `zera_plugin_init` inside `extern "C"` so C++ name mangling does not hide the exported symbol:',
          },
          {
            type: 'code',
            title: 'mymath_cpp.cpp',
            language: 'cpp',
            code: `#include "zera.h"

static bool cpp_mul(zeraVM* vm, int argc, zeraValue* args, zeraValue* out) {
    (void)argc;
    if (!zera_isNumber(args[0]) || !zera_isNumber(args[1])) {
        return zera_throwError(vm, ZERA_ERR_TYPE, "mul() expects two numbers.");
    }
    *out = zera_valFloat(zera_asNumber(args[0]) * zera_asNumber(args[1]));
    return true;
}

extern "C" ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod) {
    return zera_moduleExportFn(vm, mod, "mul", cpp_mul, 2);
}`,
          },
        ],
      },
      {
        id: 'compile-dynamic-library',
        title: 'Step 2 — Compile to .dll / .so / .dylib Directly',
        blocks: [
          {
            type: 'p',
            text: 'Compile your C, C++, or Zig file into a shared library using the include and library directories supplied by your native Zera distribution. The exact compiler flags vary by distribution and operating system.',
          },
          {
            type: 'code',
            title: 'Windows (MinGW GCC -> mymath.dll)',
            language: 'bash',
            code: '<compiler> -shared -I<zera-include> mymath.c -o mymath.dll -L<zera-lib> -lzera',
          },
          {
            type: 'code',
            title: 'Windows (MSVC cl.exe -> mymath.dll)',
            language: 'bash',
            code: '<msvc-compiler> /LD /I<zera-include> mymath.c /Fe:mymath.dll /link /LIBPATH:<zera-lib> zera.lib',
          },
          {
            type: 'code',
            title: 'Linux (GCC / Clang -> mymath.so)',
            language: 'bash',
            code: '<compiler> -shared -fPIC -I<zera-include> mymath.c -o mymath.so -L<zera-lib> -lzera',
          },
          {
            type: 'code',
            title: 'macOS (Clang -> mymath.dylib)',
            language: 'bash',
            code: '<compiler> -shared -fPIC -I<zera-include> mymath.c -o mymath.dylib -L<zera-lib> -lzera',
          },
          {
            type: 'code',
            title: 'C++ / Zig Toolchain (g++ or zig cc)',
            language: 'bash',
            code: '# C++ plugin\n<cxx-compiler> -shared -I<zera-include> mymath_cpp.cpp -o mymath_cpp.so -L<zera-lib> -lzera\n\n# Zig C-ABI compiler (`zig cc`)\nzig cc -shared -I<zera-include> mymath.c -o mymath.so -L<zera-lib> -lzera',
          },
        ],
      },
      {
        id: 'import-and-call-dynamic-lib',
        title: 'Step 3 — Import & Call the Dynamic Library in Zera',
        blocks: [
          {
            type: 'p',
            text: 'Place the compiled library next to your script (or in a relative subfolder) and import it with a file path. Zera checks the `.zera` module first and then the platform extension when one is present. You can also import one function by name.',
          },
          {
            type: 'code',
            title: 'main.zera',
            language: 'zera',
            code: `import "./mymath" as mathlib
from "./mymath" import add

print(mathlib.VERSION)
print(mathlib.add(10, 32))
print(add(1.5, 2.25))`,
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'zera main.zera\n# Output:\n# 1.0.0\n# 42\n# 3.75',
          },
        ],
      },
      {
        id: 'stateful-plugins-and-troubleshooting',
        title: 'Step 4 — Stateful plugins and troubleshooting',
        blocks: [
          {
            type: 'p',
            text: 'For C structs or native resources (graphics contexts, sockets, files) that outlive a single call, wrap the allocated pointer in `zera_valHandle()` with a GC finalizer:',
          },
          {
            type: 'code',
            title: 'counter_plugin.c',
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
        return zera_throwError(vm, ZERA_ERR_TYPE, "Counter initial value must be an Int.");
    }
    CounterState* st = (CounterState*)malloc(sizeof(CounterState));
    if (st == NULL) {
        return zera_throwError(vm, ZERA_ERR_RUNTIME, "Out of memory allocating Counter.");
    }
    st->value = initial;
    *out = zera_valHandle(vm, st, "Counter", counter_free);
    return true;
}

static bool pkg_add(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out) {
    (void)argCount;
    if (!zera_isHandle(args[0], "Counter")) {
        return zera_throwError(vm, ZERA_ERR_TYPE, "Expected a Counter handle.");
    }
    int64_t delta = 0;
    if (!zera_tryAsInt(args[1], &delta)) {
        return zera_throwError(vm, ZERA_ERR_TYPE, "Delta must be an Int.");
    }
    CounterState* st = (CounterState*)zera_asHandleData(args[0]);
    if (st == NULL) {
        return zera_throwError(vm, ZERA_ERR_VALUE, "Counter handle is closed.");
    }
    st->value += delta;
    *out = zera_valInt(vm, st->value);
    return true;
}

ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod) {
    const zeraModuleEntry entries[] = {
        ZERA_MODULE_FN("newCounter", pkg_newCounter, 1),
        ZERA_MODULE_FN("add",        pkg_add,        2),
    };
    return zera_moduleExportEntries(vm, mod, entries, 2);
}`,
          },
          {
            type: 'table',
            headers: ['Symptom / Error', 'Cause & Solution'],
            rows: [
              ['ImportError: Missing \'zera_plugin_init\' symbol', 'Forgot `ZERA_EXPORT`, forgot `extern "C"` in C++, or misspelled `zera_plugin_init`.'],
              ['The runtime library cannot be found', 'Place the runtime library where your operating system can locate it, or use the library-search setting documented by your distribution.'],
              ['The plugin cannot be loaded in the Playground', 'WebAssembly cannot load desktop native binaries. Provide a pure Zera fallback when browser support is required.'],
            ],
          },
          {
            type: 'callout',
            title: 'Lifecycle',
            text: 'A plugin is initialized when its module is imported. Release the host VM with `zera_freeVM()` when the application no longer needs it, and release any host-owned resources in their finalizers.',
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/native-plugins-and-packages',
    category: 'embedding',
    title: '6. Creating & Publishing Packages (zpm)',
    summary: 'Chapter 6 — Create Pure Zera or Native C/C++ packages with zpm, structure init.zera wrappers and zpm.json manifests, and publish to the official registry.',
    sections: [
      {
        id: 'package-types-overview',
        title: 'Step 1 — Package Types (`zera` vs `native`)',
        blocks: [
          {
            type: 'p',
            text: 'Zera packages come in two explicit types declared in `zpm.json`: pure Zera packages (`type: "zera"`) that require zero compilation, and native addon packages (`type: "native"`) that compile a dynamic C/C++ library (`_name.dll` / `_name.so` / `_name.dylib`) and wrap it in clean Zera classes.',
          },
          {
            type: 'table',
            headers: ['Property', 'Pure Zera (`"type": "zera"`)', 'Native Addon (`"type": "native"`)'],
            rows: [
              ['Build step needed?', 'No — ready immediately after install', 'Yes — runs `build.command` and checks `build.output[PLATFORM]`'],
              ['Typical files', '`zpm.json`, `init.zera`, optional submodules', '`zpm.json`, `init.zera`, `Makefile`, `src/_name.c`'],
              ['WebAssembly compatible?', 'Yes (pure Zera modules)', 'No (native dynamic libraries require OS host)'],
              ['Scaffold command', '`zpm create my-utils --type zera`', '`zpm create my-addon --type native`'],
            ],
          },
        ],
      },
      {
        id: 'pure-zera-package',
        title: 'Step 2 — Pure Zera Package Structure',
        blocks: [
          {
            type: 'code',
            title: 'zpm.json (Pure Zera)',
            language: 'json',
            code: `{
  "name": "my_utils",
  "version": "1.0.0",
  "type": "zera",
  "description": "Reusable helper utilities written in pure Zera.",
  "author": { "name": "Your Name", "email": "you@example.com" },
  "license": "MIT",
  "repository": { "type": "git", "url": "https://github.com/your-user/my_utils.git" },
  "zera": { "version": ">=1.0.0" },
  "dependencies": {}
}`,
          },
          {
            type: 'code',
            title: 'init.zera',
            language: 'zera',
            code: `fn clamp(val, low, high):
    if val < low: return low end
    if val > high: return high end
    return val
end`,
          },
        ],
      },
      {
        id: 'building-and-wrapping',
        title: 'Step 3 — Native C/C++ Package (`Makefile`, `init.zera` & `zpm.json`)',
        blocks: [
          {
            type: 'p',
            text: 'During `zpm install` or `zpm build`, `zpm` verifies all dependencies first (if any dependency fails, installation rolls back cleanly), exports `ZERA_HOME`, `ZERA_INCLUDE_DIR`, and `ZERA_LIB_DIR`, runs your build command, and verifies that the expected platform shared library was produced.',
          },
          {
            type: 'code',
            title: 'Makefile',
            language: 'bash',
            code: `CC       = gcc
ZERA_INC ?= $(ZERA_INCLUDE_DIR)
ZERA_LIB ?= $(ZERA_LIB_DIR)
CFLAGS   = -Wall -Wextra -std=c99 -O2 -I"$(ZERA_INC)"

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
\t$(CC) -shared $(CFLAGS) $^ -o $@ $(LDFLAGS)

clean:
\t$(RM_OUT)`,
          },
          {
            type: 'code',
            title: 'init.zera (Zera Class Wrapper)',
            language: 'zera',
            code: `import "./_my_pkg" as _native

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
          {
            type: 'code',
            title: 'zpm.json (Native Addon)',
            language: 'json',
            code: `{
  "name": "my_pkg",
  "version": "1.0.0",
  "type": "native",
  "description": "Counter utility with native C acceleration.",
  "author": { "name": "Your Name", "email": "you@example.com" },
  "license": "MIT",
  "repository": { "type": "git", "url": "https://github.com/your-user/my_pkg.git" },
  "zera": { "version": ">=1.0.0" },
  "build": {
    "command": "make",
    "clean": "make clean",
    "output": { "windows": "_my_pkg.dll", "linux": "_my_pkg.so", "macos": "_my_pkg.dylib" }
  },
  "dependencies": {}
}`,
          },
        ],
      },
      {
        id: 'resolution-local-global',
        title: 'Step 4 — Module Lookup Order, Local vs Global (`-g`) & CLI',
        blocks: [
          {
            type: 'p',
            text: 'When a script executes `import my_pkg`, Zera searches in strict order: 1) `stdlib/<name>/init.zera`, 2) project-local `./zera_packages/<name>` (walking up parent folders), and 3) global packages (`ZERA_PACKAGES_PATH` or `<zera>/packages/<name>`). Use `-g` with `zpm install`, `zpm remove`, `zpm update`, or `zpm list` to manage global packages.',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# Local project workflow (installs into ./zera_packages/)\nzpm init my_app\nzpm install raylib\nzpm build\n\n# Global workflow\nzpm install -g raylib\nzpm list -g\n\n# Validate and build a local package\ncd my_pkg\nzpm validate .\nzpm build .',
          },
        ],
      },
      {
        id: 'testing-publishing',
        title: 'Step 5 — Local Registry Testing & Publishing',
        blocks: [
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# 1. Test against a local directory containing multiple packages\nZERA_REGISTRY_URL=/path/to/local-packages zpm install my_pkg\n\n# 2. Test installing directly from a Git repository URL\nzpm install https://github.com/your-user/my_pkg.git',
          },
          {
            type: 'callout',
            title: 'Publishing to the Official Registry',
            text: 'Open a Pull Request against github.com/zera-language/packages adding your package folder with a valid zpm.json. Once merged, GitHub Actions validates manifests and updates index.json automatically.',
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/c-api-reference',
    category: 'embedding',
    title: '7. Complete C API Reference',
    summary: 'Chapter 7 — Signature table for the public C embedding functions documented by Zera.',
    sections: [
      {
        id: 'c-api-list',
        title: 'Public C Functions & Macros',
        blocks: [{ type: 'api-component', component: 'c-api' }],
      },
    ],
  },
];
