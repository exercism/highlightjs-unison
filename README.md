# highlightjs-unison &middot; [![GitHub license](https://img.shields.io/badge/license-MIT-blue.svg)](https://github.com/exercism/highlightjs-unison/blob/main/LICENSE) [![npm version](https://img.shields.io/npm/v/@exercism/highlightjs-unison.svg?style=flat)](https://www.npmjs.com/package/@exercism/highlightjs-unison)

This repository contains a highlight.js plugin for the [Unison language](https://www.unison-lang.org/).

## Installation

To install the package, run:

```shell
npm install @exercism/highlightjs-unison
```

Then register the grammar:

```javascript
import hljs from "highlight.js";
import hljsDefineUnison from "@exercism/highlightjs-unison";

hljs.registerLanguage("unison", hljsDefineUnison);
```

## Publish on NPM

To publish the package, run:

```shell
bun publish
```

## Local development

First, install the dependencies:

```shell
bun install
```

To run the tests, run:

```shell
bun test
```

To see the grammar in a browser, run:

```shell
bun dev
```

This will start a [Vite dev server](https://vite.dev/) with a page of highlighted Unison code.

## Credits

This grammar was originally forked from [highlightjs-unison](https://github.com/highlightjs/highlightjs-unison), written by Rúnar Bjarnason and published by Unison Computing PBC under the MIT License.
Its keywords and literal syntax also follow Unison's [VS Code extension](https://github.com/unisonweb/vscode-unison) (MIT License).

The solutions in `test/markup/solution-*.txt` and `test/detect/default.txt` come from the [Exercism Unison track](https://github.com/exercism/unison).
