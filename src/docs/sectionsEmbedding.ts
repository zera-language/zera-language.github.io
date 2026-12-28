import type { DocPage } from './types';

export const embeddingPages: DocPage[] = [
  {
    slug: 'embedding/setup-and-toolchain',
    category: 'embedding',
    title: '1. Setup, Toolchain & Linking',
    summary: 'Chapter 1 — Build the Zera shared library and compile/link C99 or C++ host programs across Windows, Linux, and macOS.',
    sources: [{ file: 'include/zera.h', line: 1 }, { file: 'Makefile', line: 1 }],
    sections: [
      {
        id: 'architecture-overview',
        title: 'Step 1 — How Zera Embedding Works',
        blocks: [
          {
            type: 'p',
            text: 'Zera exposes its entire embedding and plugin interface through a single self-contained header (`include/zera.h`). Every runtime is encapsulated inside an isolated `zeraVM*` with zero shared global mutable state, so multiple VMs can coexist safely in one host process.',
          },
          {
            type: 'list',
            items: [
              'Single header: compile C99 or C++ (`extern "C"` included) against `-Iinclude`.',
              '64-bit NaN-boxed `zeraValue`: fast inline `Int` (48-bit), `Float`, `Bool`, `Null`, and GC-managed heap objects (`OBJ_STRING`, `OBJ_ARRAY`, `OBJ_MAP`, `OBJ_RANGE`, `OBJ_HANDLE`).',
              'Shared library linking: define `-DZERA_SHARED` in host apps and plugins so `ZERA_API` resolves cleanly on Windows DLL imports and POSIX visibility.',
            ],
          },
        ],
      },
      {
        id: 'build-zera-shared',
        title: 'Step 2 — Build Zera & Register Environment Variables',
        blocks: [
          {
            type: 'p',
            text: 'First build the Zera shared library (`zera.dll` + `libzera.dll.a` on Windows, `libzera.so` on Linux, `libzera.dylib` on macOS) and optionally install `ZERA_HOME` and `PATH`:',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'git clone https://github.com/zera-language/zera.git\ncd zera\nmake            # Produces build/bin/zera, zpm, and the shared library\nmake env        # Optional: registers build/bin and ZERA_HOME in OS env vars',
          },
        ],
      },
      {
        id: 'compile-link-hosts',
        title: 'Step 3 — Compile & Link C or C++ Host Applications',
        blocks: [
          {
            type: 'code',
            title: 'Windows (MinGW / GCC)',
            language: 'bash',
            code: 'gcc -Iinclude -std=c99 -O2 -DZERA_SHARED app.c -o build\\bin\\app.exe -Lbuild\\bin -lzera -lm\n.\\build\\bin\\app.exe',
          },
          {
            type: 'code',
            title: 'Linux (GCC / Clang)',
            language: 'bash',
            code: "gcc -Iinclude -std=c99 -O2 -DZERA_SHARED app.c -o app -Lbuild/bin -lzera -lm -Wl,-rpath,'$ORIGIN/build/bin'\n./app",
          },
          {
            type: 'code',
            title: 'macOS (Clang)',
            language: 'bash',
            code: 'clang -Iinclude -std=c99 -O2 -DZERA_SHARED app.c -o app -Lbuild/bin -lzera -lm -Wl,-rpath,@executable_path/build/bin\n./app',
          },
          {
            type: 'code',
            title: 'C++17 Host (GCC / Clang)',
            language: 'bash',
            code: "g++ -Iinclude -std=c++17 -O2 -DZERA_SHARED app.cpp -o app -Lbuild/bin -lzera -lm -Wl,-rpath,'$ORIGIN/build/bin'",
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/vm-and-execution',
    category: 'embedding',
    title: '2. VM Lifecycle & Execution',
    summary: 'Chapter 2 — Initialize zeraVM, configure runtime search paths, run scripts, and call Zera functions from C/C++.',
    sources: [{ file: 'include/zera.h', line: 271 }, { file: 'tests/embedding/test_embed_basic.c', line: 1 }],
    sections: [
      {
        id: 'vm-lifecycle',
        title: 'Step 1 — Create, Configure & Destroy a VM',
        blocks: [
          {
            type: 'p',
            text: 'Initialize a runtime with `zera_newVM()`, configure the standard library and package paths if running outside the repository root, register built-in stdlib C primitives with `zera_registerStdModules(vm)`, and release all memory with `zera_freeVM(vm)`.',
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
    zera_registerStdModules(vm);
    zera_setArgs(vm, argc, argv);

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
        id: 'globals-and-callbacks',
        title: 'Step 2 — Globals & First-Class Callables',
        blocks: [
          {
            type: 'list',
            items: [
              '`zera_interpret(vm, sourceName, source)` compiles and runs inline source code.',
              '`zera_interpretFile(vm, path)` loads and runs a `.zera` script file.',
              '`zera_setGlobal` / `zera_getGlobal` exchange top-level variables with the VM.',
              '`zera_callGlobal` calls a global Zera function by name; `zera_callFromC` invokes any closure, lambda, or bound method validated with `zera_isCallable(val)`.',
            ],
          },
        ],
      },
      {
        id: 'cpp-raii-wrapper',
        title: 'Step 3 — Clean RAII Wrapper in C++',
        blocks: [
          {
            type: 'code',
            title: 'zera_host.hpp',
            language: 'c',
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
    summary: 'Chapter 3 — Create, inspect, and mutate Numbers, UTF-8 Strings, Arrays, Maps, and Ranges via zera.h.',
    sources: [{ file: 'include/zera.h', line: 205 }, { file: 'tests/embedding/test_embed_values_api.c', line: 1 }],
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
            title: 'Automatic BigInt Handling',
            text: '`zera_valInt(vm, i64)` automatically creates an inline 48-bit Int when in range and promotes to heap `BigInt` when outside `[-140737488355328, 140737488355327]`. `zera_isInt` and `zera_tryAsInt` handle both transparently.',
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
            code: `zeraValue a = zera_valCString(vm, "مرحبا");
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
int64_t count = zera_rangeLength(rng);       /* 5 */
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
    title: '4. Modules, Handles, GC & Errors',
    summary: 'Chapter 4 — Export C modules, manage native pointers with GC finalizers, root temporary values, and raise typed Zera exceptions.',
    sources: [{ file: 'include/zera.h', line: 280 }, { file: 'tests/embedding/test_embed_handles_gc.c', line: 1 }],
    sections: [
      {
        id: 'registering-c-modules',
        title: 'Step 1 — Register C Functions & Constants',
        blocks: [
          {
            type: 'p',
            text: 'Every native function exposed to Zera uses `bool fn(zeraVM* vm, int argCount, zeraValue* args, zeraValue* out)`. Use `arity >= 0` for fixed parameter counts or `-1` for variadic functions.',
          },
          {
            type: 'code',
            title: 'module_host.c',
            language: 'c',
            code: `static bool host_div(zeraVM* vm, int argc, zeraValue* args, zeraValue* out) {
    (void)argc;
    if (!zera_isNumber(args[0]) || !zera_isNumber(args[1])) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "div() expects two numbers.");
    }
    double denom = zera_asNumber(args[1]);
    if (denom == 0.0) {
        return zera_raiseError(vm, ZERA_ERR_ZERO_DIVISION, "Division by zero.");
    }
    *out = zera_valFloat(zera_asNumber(args[0]) / denom);
    return true;
}

/* Inside host setup: */
const zeraModuleEntry entries[] = {
    ZERA_MODULE_FN("div", host_div, 2),
    ZERA_MODULE_VAL("VERSION", zera_valInt(vm, 1)),
};
zera_registerCModule(vm, "host", entries, 2);`,
          },
        ],
      },
      {
        id: 'handles-and-gc',
        title: 'Step 2 — Native Handles & GC Pinning Rules',
        blocks: [
          {
            type: 'list',
            ordered: true,
            items: [
              'Use `zera_valHandle(vm, ptr, "MyType", myFinalizer)` to attach a C/C++ resource pointer to a GC-managed Zera Handle. When the handle becomes unreachable, the GC invokes `myFinalizer(vm, ptr)`.',
              'Validate handles with `zera_isHandle(val, "MyType")` and unwrap via `zera_asHandleData(val)`. Call `zera_closeHandleValue(vm, val)` for deterministic early close (`zera_asHandleData` becomes `NULL`).',
              'Pin newly created heap `zeraValue` values (`zera_push`/`zera_pop`) across any subsequent call that allocates (`zera_valString`, `zera_arrayAppend`, `zera_mapSetVal`, etc.).',
              'For objects cached across multiple C calls, store them via `int id = zera_pinValue(vm, val)`, fetch with `zera_getPinnedValue(vm, id)`, and release with `zera_unpinValue(vm, id)`.',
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

/* Long-lived pin across calls */
int pinId = zera_pinValue(vm, handle);
zera_collectGarbage(vm); /* handle stays alive because it is pinned */
assert(zera_isHandle(zera_getPinnedValue(vm, pinId), "HostBox"));
zera_unpinValue(vm, pinId);`,
          },
        ],
      },
      {
        id: 'error-kinds-table',
        title: 'Step 3 — Typed Exceptions from C (`zera_raiseError`)',
        blocks: [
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
    slug: 'embedding/native-plugins-and-packages',
    category: 'embedding',
    title: '5. Native Plugins & Packages (zpm)',
    summary: 'Chapter 5 — Build standalone dynamic libraries (.dll/.so/.dylib), wrap them in Zera packages, and distribute via zpm.',
    sources: [
      { file: 'include/zera.h', line: 205 },
      { file: 'src/vm/zera_module.c', line: 438 },
      { file: 'tools/zpm/manifest.zera', line: 1 },
      { file: 'tools/zpm/builder.zera', line: 1 },
    ],
    sections: [
      {
        id: 'scaffold-with-zpm',
        title: 'Step 1 — Scaffold a Typed Package with zpm',
        blocks: [
          {
            type: 'p',
            text: 'Use `zpm create` with an explicit type: `zera` for pure Zera packages or `native` for packages that compile a C/C++ shared library and expose it through `init.zera`.',
          },
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: 'zpm create my-utils --type zera\nzpm create my-addon --type native\n\ncd my-addon\nzpm validate .\nzpm build .',
          },
        ],
      },
      {
        id: 'writing-dynamic-plugin-c',
        title: 'Step 2 — Export zera_plugin_init in Your Native Library',
        blocks: [
          {
            type: 'p',
            text: 'Native plugins compile against `include/zera.h` and export `ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod)`. Zera loads the platform library automatically when imported (`import "./_my_pkg"`).',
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
    if (!zera_isHandle(args[0], "Counter")) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "Expected a Counter handle.");
    }
    int64_t delta = 0;
    if (!zera_tryAsInt(args[1], &delta)) {
        return zera_raiseError(vm, ZERA_ERR_TYPE, "Delta must be an Int.");
    }
    CounterState* st = (CounterState*)zera_asHandleData(args[0]);
    if (st == NULL) {
        return zera_raiseError(vm, ZERA_ERR_VALUE, "Counter handle is closed.");
    }
    st->value += delta;
    *out = zera_valInt(vm, st->value);
    return true;
}

ZERA_EXPORT bool zera_plugin_init(zeraVM* vm, zeraObjModule* mod) {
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
        id: 'building-and-wrapping',
        title: 'Step 3 — Cross-Platform Makefile, init.zera & zpm.json',
        blocks: [
          {
            type: 'p',
            text: 'During `zpm install` or `zpm build`, `zpm` exports `ZERA_HOME`, `ZERA_INCLUDE_DIR`, and `ZERA_LIB_DIR` automatically. `import my_pkg` checks `stdlib/`, then project-local `zera_packages/`, then global `ZERA_PACKAGES_PATH` / `<zera>/packages/`.',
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
\t$(CC) -shared $(CFLAGS) $^ -o $@ $(LDFLAGS)

clean:
\t$(RM_OUT)`,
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
          {
            type: 'code',
            title: 'zpm.json',
            language: 'text',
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
        id: 'testing-publishing',
        title: 'Step 4 — Local Testing & Publishing to Registry',
        blocks: [
          {
            type: 'code',
            title: 'terminal',
            language: 'bash',
            code: '# 1. Test against a local directory of packages\nZERA_REGISTRY_URL=/path/to/local-packages zpm install my_pkg\n\n# 2. Test directly from Git\nzpm install https://github.com/your-user/my_pkg.git',
          },
          {
            type: 'callout',
            title: 'Publishing to Official Registry',
            text: 'Open a Pull Request against github.com/zera-language/packages adding your package directory. Once merged, GitHub Actions updates index.json automatically.',
          },
        ],
      },
    ],
  },
  {
    slug: 'embedding/c-api-reference',
    category: 'embedding',
    title: '6. Complete C API Reference',
    summary: 'Chapter 6 — Source-synchronized signature table for every ZERA_API function exported by include/zera.h.',
    sources: [{ file: 'include/zera.h', line: 1 }],
    sections: [
      {
        id: 'c-api-list',
        title: 'Exported C Functions & Macros (include/zera.h)',
        blocks: [{ type: 'api-component', component: 'c-api' }],
      },
    ],
  },
];
