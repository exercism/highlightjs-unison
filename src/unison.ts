/*
Language: Unison
Description: A friendly programming language from the future
Category: functional
Author: Rúnar Bjarnason <runarorama@gmail.com>
Maintainer: Exercism
Website: https://www.unison-lang.org/

Originally forked from highlightjs-unison
(https://github.com/highlightjs/highlightjs-unison).
Copyright (c) 2023 Unison Computing PBC, MIT License.
*/

import { type HLJSApi, type Language, type Mode } from "highlight.js";

const KEYWORDS = [
  "ability",
  "cases",
  "do",
  "else",
  "forall",
  "handle",
  "if",
  "let",
  "match",
  "namespace",
  "structural",
  "then",
  "type",
  "unique",
  "use",
  "where",
  "with",
];

const LITERALS = ["true", "false"];

// These words are rare in other languages, so they help auto-detection.
const KEYWORD_RELEVANCE: Record<string, number> = {
  ability: 5,
  cases: 3,
  handle: 3,
  structural: 5,
  unique: 5,
};

// Unison names may end in ' or ! (for example `go'` or `foo!`).
const NAME_CHARS = "[\\w'!]";
const NAME = `[A-Za-z_]${NAME_CHARS}*`;
const QUALIFIED_NAME = `${NAME}(?:\\.${NAME})*`;
const NOT_A_KEYWORD = `(?!(?:${KEYWORDS.join("|")})(?!${NAME_CHARS}))`;

export default function (hljs: HLJSApi): Language {
  const LINE_COMMENT: Mode = hljs.COMMENT(/--/, /$/);

  const BLOCK_COMMENT: Mode = hljs.COMMENT(/\{-/, /-\}/, {
    contains: ["self"],
  });

  // Everything after a line that starts with `---` is ignored by Unison.
  const EOF_COMMENT: Mode = hljs.COMMENT(/^---/, /(?!)/);

  const COMMENTS: Mode[] = [EOF_COMMENT, BLOCK_COMMENT, LINE_COMMENT];

  const NUMBER: Mode = {
    scope: "number",
    relevance: 0,
    variants: [
      { match: /\b0xs[0-9a-fA-F]*\b/ }, // bytes literal
      { match: /[+-]?\b0x[0-9a-fA-F]+\b/ },
      { match: /[+-]?\b0o[0-7]+\b/ },
      { match: /[+-]?\b0b[01]+\b/ },
      { match: /[+-]?\b\d+(?:\.\d+)?(?:[eE][+-]?\d+)?\b/ },
    ],
  };

  const STRING: Mode = {
    scope: "string",
    relevance: 0,
    variants: [
      { begin: /"""/, end: /"""/ },
      { begin: /"/, end: /"/, contains: [hljs.BACKSLASH_ESCAPE] },
    ],
  };

  // `?a`, `?\n` and `?\s` are character literals.
  const CHAR: Mode = {
    scope: "string",
    match: /\?(?:\\.|[^\\\s])/,
    relevance: 0,
  };

  // `Nat`, `Optional.Some` and `Equal` are types, abilities or constructors.
  // The negative lookahead stops a namespace such as `List` in `List.map`
  // from matching.
  const TYPE: Mode = {
    scope: "type",
    match: new RegExp(`\\b(?:${NAME}\\.)*[A-Z]${NAME_CHARS}*(?![\\w'!.])`),
    relevance: 0,
  };

  // `List.map` is a plain qualified term name. Matching it whole keeps
  // `List` from being styled as a type.
  const QUALIFIED_TERM: Mode = {
    match: new RegExp(`\\b(?:${NAME}\\.)+[a-z_]${NAME_CHARS}*`),
    relevance: 0,
  };

  const BOOLEAN_OPERATOR: Mode = {
    scope: "keyword",
    match: /&&|\|\|/,
    relevance: 0,
  };

  const FORALL: Mode = {
    scope: "keyword",
    match: /∀/,
  };

  const OPERATOR: Mode = {
    scope: "operator",
    match: /[-!#$%&*+/<=>@^|~:\\]+/,
    relevance: 0,
  };

  // `name : Type` at the start of a line is a type signature.
  const SIGNATURE: Mode = {
    match: [/^[ \t]*/, new RegExp(QUALIFIED_NAME), /[ \t]*:(?=\s)/],
    scope: { 2: "title.function" },
    relevance: 2,
  };

  // `name args =` at the start of a line defines a term.
  const DEFINITION: Mode = {
    scope: "title.function",
    match: new RegExp(
      `^${NOT_A_KEYWORD}${QUALIFIED_NAME}(?=(?:[ \\t][^=\\n]*)?[ \\t]=(?:[ \\t]|$))`
    ),
    relevance: 0,
  };

  // `unique type Name`, `structural type Name` and `ability Name`.
  const TYPE_DECLARATION: Mode = {
    match: [
      /\b(?:(?:unique|structural)[ \t]+)?(?:type|ability)/,
      /[ \t]+/,
      new RegExp(QUALIFIED_NAME),
    ],
    scope: { 1: "keyword", 3: "title.class" },
    relevance: 10,
  };

  // `> expression` and `test> name = ...` are watch expressions.
  const WATCH: Mode = {
    scope: "meta",
    match: /^[a-z]*>(?=\s)/,
  };

  const CODE_FENCE_END = /^[ \t]*`{3,}[ \t]*$/;

  const DOC: Mode = {
    scope: "comment",
    begin: /\{\{/,
    end: /\}\}/,
    relevance: 10,
    contains: [],
  };

  DOC.contains = [
    // A fence with a language name holds code in another language.
    {
      scope: "code",
      begin: /^[ \t]*`{3,}[ \t]*\w+[ \t]*$/,
      end: CODE_FENCE_END,
    },
    {
      begin: /^[ \t]*(?:@typecheck[ \t]*)?`{3,}[ \t]*$/,
      end: CODE_FENCE_END,
      excludeBegin: true,
      excludeEnd: true,
      subLanguage: "unison",
    },
    {
      begin: /``/,
      end: /``/,
      excludeBegin: true,
      excludeEnd: true,
      subLanguage: "unison",
    },
    {
      scope: "code",
      variants: [
        { begin: /''/, end: /''/ },
        { begin: /`/, end: /`/ },
      ],
    },
    DOC,
    // `@source{x}`, `@signature{x}` and `@eval{x}`.
    {
      begin: /@[a-zA-Z]+[ \t]*\{/,
      end: /\}/,
      beginScope: "doctag",
      endScope: "doctag",
      subLanguage: "unison",
    },
    // `{Name}` and `{type Name}` link to definitions.
    {
      scope: "doctag",
      match: /\{(?:(?:type|ability)[ \t]+)?[^{}\s]+\}/,
    },
    {
      scope: "section",
      match: /^[ \t]*#{1,6}[ \t].*$/,
    },
    {
      scope: "strong",
      match: /\*[^*\s](?:[^*\n]*[^*\s])?\*/,
    },
    {
      scope: "emphasis",
      match: /\b_[^_\s](?:[^_\n]*[^_\s])?_(?!\w)/,
    },
    {
      scope: "deletion",
      match: /~~[^~\n]+~~/,
    },
  ];

  return {
    name: "Unison",
    aliases: ["u"],
    case_insensitive: false,
    keywords: {
      $pattern: new RegExp(NAME),
      keyword: KEYWORDS.map((word) =>
        word in KEYWORD_RELEVANCE ? `${word}|${KEYWORD_RELEVANCE[word]}` : word
      ),
      literal: LITERALS,
    },
    contains: [
      ...COMMENTS,
      DOC,
      WATCH,
      TYPE_DECLARATION,
      SIGNATURE,
      DEFINITION,
      STRING,
      CHAR,
      NUMBER,
      QUALIFIED_TERM,
      TYPE,
      BOOLEAN_OPERATOR,
      FORALL,
      OPERATOR,
    ],
  };
}
