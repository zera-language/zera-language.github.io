import { StreamLanguage, HighlightStyle, syntaxHighlighting } from '@codemirror/language';
import { tags } from '@lezer/highlight';
import apiData from '../generated/zera-api.generated.json';

const KEYWORD_LIST = apiData.keywords
  .map((k) => k.keyword)
  .filter((k) => k !== 'True' && k !== 'False' && k !== 'Null');
const KEYWORD_SET = new Set(KEYWORD_LIST);
const CONST_SET = new Set(['True', 'False', 'Null']);
const BUILTIN_SET = new Set(apiData.builtins.map((b) => b.name));
const EXCEPTION_SET = new Set(apiData.exceptions.map((e) => e.name));

interface ZeraStreamState {
  blockCommentDepth: number;
  inString: '"' | "'" | '`' | null;
}

export const zeraLanguage = StreamLanguage.define<ZeraStreamState>({
  name: 'zera',
  startState: () => ({ blockCommentDepth: 0, inString: null }),
  token(stream, state) {
    if (state.blockCommentDepth > 0) {
      while (!stream.eol()) {
        if (stream.match('#*')) {
          state.blockCommentDepth++;
        } else if (stream.match('*#')) {
          state.blockCommentDepth--;
          if (state.blockCommentDepth === 0) break;
        } else {
          stream.next();
        }
      }
      return 'comment';
    }

    if (state.inString) {
      const q = state.inString;
      while (!stream.eol()) {
        const ch = stream.next();
        if (q !== '`' && ch === '\\') {
          stream.next();
        } else if (ch === q) {
          state.inString = null;
          break;
        }
      }
      return 'string';
    }

    if (stream.eatSpace()) return null;

    if (stream.match('#*')) {
      state.blockCommentDepth = 1;
      while (!stream.eol()) {
        if (stream.match('#*')) {
          state.blockCommentDepth++;
        } else if (stream.match('*#')) {
          state.blockCommentDepth--;
          if (state.blockCommentDepth === 0) break;
        } else {
          stream.next();
        }
      }
      return 'comment';
    }

    if (stream.peek() === '#') {
      stream.skipToEnd();
      return 'comment';
    }

    const ch = stream.peek();
    if (ch === '"' || ch === "'" || ch === '`') {
      stream.next();
      state.inString = ch;
      while (!stream.eol()) {
        const c = stream.next();
        if (ch !== '`' && c === '\\') {
          stream.next();
        } else if (c === ch) {
          state.inString = null;
          break;
        }
      }
      return 'string';
    }

    if (stream.match(/^0[xX][0-9a-fA-F_]+/) || stream.match(/^\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?[\d_]+)?/)) {
      return 'number';
    }

    if (stream.match(/^(?:\.\.\.|\.\.|\/\/=|\/\/|\+\+|--|<<|>>|=>|==|!=|<=|>=|[+\-*/%]=|[+\-*/%&|^~!<>?:=])/)) {
      return 'operator';
    }

    if (stream.match(/^[^\s()[\]{},.:;+\-*/%&|^~!<>?="'`#0-9][^\s()[\]{},.:;+\-*/%&|^~!<>?="'`#]*/)) {
      const word = stream.current();
      if (KEYWORD_SET.has(word)) return 'keyword';
      if (CONST_SET.has(word)) return 'atom';
      if (BUILTIN_SET.has(word)) return 'variableName.standard';
      if (EXCEPTION_SET.has(word)) return 'typeName';
      // StreamLanguage accepts token names, not nested Lezer tag expressions.
      if (stream.peek() === '(') return 'function';
      return 'variableName';
    }

    stream.next();
    return null;
  },
});

export const zeraHighlightStyle = HighlightStyle.define([
  { tag: tags.keyword, color: 'var(--tok-kw)', fontWeight: '500' },
  { tag: tags.atom, color: 'var(--tok-const)' },
  { tag: tags.typeName, color: 'var(--tok-type)' },
  { tag: tags.standard(tags.variableName), color: 'var(--tok-builtin)' },
  { tag: tags.function(tags.variableName), color: 'var(--tok-fn)' },
  { tag: tags.string, color: 'var(--tok-str)' },
  { tag: tags.number, color: 'var(--tok-num)' },
  { tag: tags.comment, color: 'var(--tok-comment)', fontStyle: 'italic' },
  { tag: tags.operator, color: 'var(--tok-op)' },
]);

export const zeraHighlightExtension = syntaxHighlighting(zeraHighlightStyle);

export interface HighlightToken {
  text: string;
  cls: string | null;
}

const TOKEN_RE =
  /(#\*[\s\S]*?\*#|#[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`[^`]*`|\b0[xX][0-9a-fA-F_]+\b|\b\d[\d_]*(?:\.[\d_]+)?(?:[eE][+-]?[\d_]+)?\b|\.\.\.|\.\.|\/\/=|\/\/|\+\+|--|<<|>>|==|!=|<=|>=|[+\-*/%]=|[+\-*/%&|^~!<>?:=]|[A-Za-z_\u0080-\uFFFF][A-Za-z0-9_\u0080-\uFFFF]*)/g;

export function tokenizeZeraLine(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let last = 0;
  TOKEN_RE.lastIndex = 0;

  let m: RegExpExecArray | null;
  while ((m = TOKEN_RE.exec(line)) !== null) {
    if (m.index > last) {
      tokens.push({ text: line.slice(last, m.index), cls: null });
    }
    const word = m[0];
    let cls: string | null = null;
    if (word.startsWith('#')) {
      cls = 'tok-comment';
    } else if (word.startsWith('"') || word.startsWith("'") || word.startsWith('`')) {
      cls = 'tok-str';
    } else if (/^\d/.test(word)) {
      cls = 'tok-num';
    } else if (KEYWORD_SET.has(word)) {
      cls = 'tok-kw';
    } else if (CONST_SET.has(word)) {
      cls = 'tok-const';
    } else if (BUILTIN_SET.has(word)) {
      cls = 'tok-builtin';
    } else if (EXCEPTION_SET.has(word)) {
      cls = 'tok-type';
    } else if (/^[.+\-*/%&|^~!<>?:=]/.test(word)) {
      cls = 'tok-op';
    } else if (line[TOKEN_RE.lastIndex] === '(') {
      cls = 'tok-fn';
    }
    tokens.push({ text: word, cls });
    last = TOKEN_RE.lastIndex;
  }

  if (last < line.length) {
    tokens.push({ text: line.slice(last), cls: null });
  }
  return tokens;
}

const C_KEYWORDS = new Set([
  'auto', 'break', 'case', 'const', 'continue', 'default', 'do', 'else', 'enum',
  'extern', 'for', 'goto', 'if', 'inline', 'register', 'restrict', 'return',
  'sizeof', 'static', 'struct', 'switch', 'typedef', 'union', 'volatile', 'while',
  // C++ additions
  'alignas', 'alignof', 'and', 'and_eq', 'asm', 'bitand', 'bitor', 'catch',
  'class', 'constexpr', 'const_cast', 'decltype', 'delete', 'dynamic_cast',
  'explicit', 'export', 'final', 'friend', 'mutable', 'namespace', 'new',
  'noexcept', 'not', 'not_eq', 'nullptr', 'operator', 'or', 'or_eq', 'override',
  'private', 'protected', 'public', 'reinterpret_cast', 'static_assert',
  'static_cast', 'template', 'this', 'throw', 'try', 'typename', 'using',
  'virtual', 'xor', 'xor_eq',
]);

const C_TYPES = new Set([
  'void', 'bool', 'char', 'short', 'int', 'long', 'float', 'double', 'signed',
  'unsigned', 'size_t', 'ssize_t', 'ptrdiff_t', 'intptr_t', 'uintptr_t',
  'int8_t', 'int16_t', 'int32_t', 'int64_t', 'uint8_t', 'uint16_t', 'uint32_t', 'uint64_t',
  'FILE', 'HMODULE',
  // C++ STL & Zera ABI types
  'std', 'unique_ptr', 'runtime_error', 'string', 'string_view', 'vector',
  'zeraVM', 'zeraObj', 'zeraObjModule', 'zeraObjType', 'zeraValue', 'zeraValueType',
  'zeraResult', 'zeraErrorKind', 'zeraModuleEntry', 'zeraBuiltinFn',
  'zeraFinalizerFn', 'zeraPluginInitFn',
]);

const C_CONSTANTS = new Set([
  'true', 'false', 'NULL', 'ZERA_API', 'ZERA_EXPORT', 'ZERA_SHARED',
  'ZERA_BUILD_SHARED', 'ZERA_NAN_BOXING', 'ZERA_PLUGIN_EXT',
  'ZERA_VERSION', 'ZERA_VERSION_MAJOR', 'ZERA_VERSION_MINOR', 'ZERA_VERSION_PATCH', 'ZERA_API_VERSION',
  'ZERA_SUCCESS', 'ZERA_COMPILE_ERROR', 'ZERA_RUNTIME_ERROR',
  'ZERA_ERR_RUNTIME', 'ZERA_ERR_TYPE', 'ZERA_ERR_VALUE', 'ZERA_ERR_ZERO_DIVISION',
  'ZERA_ERR_INDEX', 'ZERA_ERR_KEY', 'ZERA_ERR_NAME', 'ZERA_ERR_ATTRIBUTE',
  'ZERA_ERR_ACCESS', 'ZERA_ERR_IMPORT',
  'ZERA_MODULE_FN', 'ZERA_MODULE_VAL',
  'OBJ_ARRAY', 'OBJ_BIGINT', 'OBJ_BOUND_METHOD', 'OBJ_CLASS', 'OBJ_CLOSURE',
  'OBJ_FUNCTION', 'OBJ_HANDLE', 'OBJ_INSTANCE', 'OBJ_MAP', 'OBJ_MODULE',
  'OBJ_NATIVE', 'OBJ_NATIVE_METHOD', 'OBJ_RANGE', 'OBJ_STRING', 'OBJ_UPVALUE',
]);

const C_TOKEN_RE =
  /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b0[xX][0-9a-fA-F]+[uUlL]*\b|\b0[bB][01]+[uUlL]*\b|\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?[fFuUlL]*\b|->|::|<<=|>>=|<<|>>|<=|>=|==|!=|&&|\|\||\+\+|--|[+\-*/%&|^~!<>?=:]|[A-Za-z_][A-Za-z0-9_]*)/g;

function tokenizeCSegment(seg: string, tokens: HighlightToken[]) {
  let last = 0;
  C_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = C_TOKEN_RE.exec(seg)) !== null) {
    if (m.index > last) {
      tokens.push({ text: seg.slice(last, m.index), cls: null });
    }
    const word = m[0];
    let cls: string | null = null;
    if (word.startsWith('//')) {
      cls = 'tok-comment';
    } else if (word.startsWith('"') || word.startsWith("'")) {
      cls = 'tok-str';
    } else if (/^\d/.test(word)) {
      cls = 'tok-num';
    } else if (C_KEYWORDS.has(word)) {
      cls = 'tok-kw';
    } else if (C_TYPES.has(word)) {
      cls = 'tok-type';
    } else if (C_CONSTANTS.has(word) || /^ZERA_[A-Z0-9_]+$/.test(word)) {
      cls = 'tok-const';
    } else if (/^(?:->|::|[+\-*/%&|^~!<>?=:])/.test(word)) {
      cls = 'tok-op';
    } else if (word.startsWith('zera_')) {
      cls = 'tok-builtin';
    } else if (seg[C_TOKEN_RE.lastIndex] === '(') {
      cls = 'tok-fn';
    }
    tokens.push({ text: word, cls });
    last = C_TOKEN_RE.lastIndex;
  }
  if (last < seg.length) {
    tokens.push({ text: seg.slice(last), cls: null });
  }
}

function tokenizeCLines(lines: string[]): HighlightToken[][] {
  let inBlockComment = false;
  return lines.map((line) => {
    const tokens: HighlightToken[] = [];
    let i = 0;

    if (!inBlockComment) {
      const pre = line.match(/^(\s*#\s*[A-Za-z_]+)(.*)$/);
      if (pre) {
        tokens.push({ text: pre[1], cls: 'tok-kw' });
        const rest = pre[2];
        const inc = rest.match(/^(\s*)(<[^>\n]+>|"[^"\n]+")(.*)$/);
        if (inc) {
          if (inc[1]) tokens.push({ text: inc[1], cls: null });
          tokens.push({ text: inc[2], cls: 'tok-str' });
          if (inc[3]) tokenizeCSegment(inc[3], tokens);
        } else if (rest) {
          tokenizeCSegment(rest, tokens);
        }
        return tokens;
      }
    }

    while (i < line.length) {
      if (inBlockComment) {
        const end = line.indexOf('*/', i);
        if (end === -1) {
          tokens.push({ text: line.slice(i), cls: 'tok-comment' });
          break;
        }
        tokens.push({ text: line.slice(i, end + 2), cls: 'tok-comment' });
        i = end + 2;
        inBlockComment = false;
      } else {
        const start = line.indexOf('/*', i);
        if (start === -1) {
          tokenizeCSegment(line.slice(i), tokens);
          break;
        }
        // Check whether a single-line comment or string precedes `/*` on this line.
        const before = line.slice(i, start);
        if (before.includes('//')) {
          tokenizeCSegment(line.slice(i), tokens);
          break;
        }
        if (before) tokenizeCSegment(before, tokens);
        const end = line.indexOf('*/', start + 2);
        if (end === -1) {
          tokens.push({ text: line.slice(start), cls: 'tok-comment' });
          inBlockComment = true;
          break;
        }
        tokens.push({ text: line.slice(start, end + 2), cls: 'tok-comment' });
        i = end + 2;
      }
    }
    return tokens;
  });
}

const BASH_CMDS = new Set([
  'gcc', 'g++', 'clang', 'clang++', 'cl', 'zig', 'make', 'cmake', 'git',
  'cd', 'export', 'set', 'zera', 'zpm', 'node', 'npm', 'python', 'ifeq',
  'else', 'endif', 'all', 'clean',
]);

const BASH_TOKEN_RE =
  /(#[^\n]*|"(?:\\.|[^"\\])*"|'[^']*'|\$\{[A-Za-z_][A-Za-z0-9_]*\}|\$\([A-Za-z0-9_]+\)|\$[A-Za-z_][A-Za-z0-9_]*|%[A-Za-z_][A-Za-z0-9_]*%|(?:^|\s)--?[A-Za-z0-9_+-]+(?:=[^\s]*)?|\b[A-Za-z0-9_+]+\b)/g;

function tokenizeBashLine(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let last = 0;
  BASH_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = BASH_TOKEN_RE.exec(line)) !== null) {
    if (m.index > last) {
      tokens.push({ text: line.slice(last, m.index), cls: null });
    }
    const word = m[0];
    let cls: string | null = null;
    if (word.startsWith('#')) {
      cls = 'tok-comment';
    } else if (word.startsWith('"') || word.startsWith("'")) {
      cls = 'tok-str';
    } else if (word.startsWith('$') || word.startsWith('%')) {
      cls = 'tok-type';
    } else if (word.trimStart().startsWith('-')) {
      cls = 'tok-const';
    } else if (BASH_CMDS.has(word)) {
      cls = 'tok-kw';
    }
    tokens.push({ text: word, cls });
    last = BASH_TOKEN_RE.lastIndex;
  }
  if (last < line.length) {
    tokens.push({ text: line.slice(last), cls: null });
  }
  return tokens;
}

const JSON_TOKEN_RE = /("(?:\\.|[^"\\])*"(?=\s*:)|"(?:\\.|[^"\\])*"|\b(?:true|false|null)\b|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?)/g;

function tokenizeJsonLine(line: string): HighlightToken[] {
  const tokens: HighlightToken[] = [];
  let last = 0;
  JSON_TOKEN_RE.lastIndex = 0;
  let m: RegExpExecArray | null;
  while ((m = JSON_TOKEN_RE.exec(line)) !== null) {
    if (m.index > last) {
      tokens.push({ text: line.slice(last, m.index), cls: null });
    }
    const word = m[0];
    let cls: string | null = null;
    if (word.startsWith('"')) {
      const rest = line.slice(JSON_TOKEN_RE.lastIndex);
      cls = /^\s*:/.test(rest) ? 'tok-type' : 'tok-str';
    } else if (word === 'true' || word === 'false' || word === 'null') {
      cls = 'tok-const';
    } else {
      cls = 'tok-num';
    }
    tokens.push({ text: word, cls });
    last = JSON_TOKEN_RE.lastIndex;
  }
  if (last < line.length) {
    tokens.push({ text: line.slice(last), cls: null });
  }
  return tokens;
}

export function tokenizeCode(code: string, language: string = 'zera'): HighlightToken[][] {
  const lines = code.replace(/\r\n/g, '\n').split('\n');
  if (language === 'zera') {
    return lines.map((line) => tokenizeZeraLine(line));
  }
  if (language === 'c' || language === 'cpp') {
    return tokenizeCLines(lines);
  }
  if (language === 'bash') {
    return lines.map((line) => tokenizeBashLine(line));
  }
  if (language === 'json') {
    return lines.map((line) => tokenizeJsonLine(line));
  }
  return lines.map((line) => [{ text: line, cls: null }]);
}
