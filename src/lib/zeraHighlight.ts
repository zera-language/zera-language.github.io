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

    if (stream.match(/^(?:\.\.\.|\.\.|\/\/=|\/\/|\+\+|--|<<|>>|==|!=|<=|>=|[+\-*/%]=|[+\-*/%&|^~!<>?:=])/)) {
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
