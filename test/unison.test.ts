import { describe, expect, test } from "bun:test";
import { Glob } from "bun";
import Path from "path";
import hljs from "highlight.js";
import hljsDefineUnison from "../src/unison";

hljs.registerLanguage("unison", hljsDefineUnison);

test("detect", async () => {
  const code = await Bun.file(
    Path.join(__dirname, "detect", "default.txt")
  ).text();
  const actual = hljs.highlightAuto(code).language;
  expect(actual).toBe("unison");
});

// Browsers without lookbehind support throw a SyntaxError when they load
// a grammar that uses it, so the grammar must not contain any.
test("no lookbehind", async () => {
  const source = await Bun.file(
    Path.join(__dirname, "..", "src", "unison.ts")
  ).text();
  expect(source).not.toMatch(/\(\?<[=!]/);

  const regexes: RegExp[] = [];
  const seen = new Set<object>();
  const collect = (value: unknown) => {
    if (value instanceof RegExp) {
      regexes.push(value);
    } else if (value && typeof value === "object" && !seen.has(value)) {
      seen.add(value);
      Object.values(value).forEach(collect);
    }
  };
  collect(hljsDefineUnison(hljs));

  expect(regexes.length).toBeGreaterThan(0);
  for (const regex of regexes) {
    expect(regex.source).not.toMatch(/\(\?<[=!]/);
  }
});

describe("markup", async () => {
  const markupFilePaths = new Glob("test/markup/*.txt").scan(".");
  const toExpectedPath = (path: Path.ParsedPath) =>
    Path.format({ ...path, base: "", ext: ".expected" });

  for await (const filePath of markupFilePaths) {
    const path = Path.parse(filePath);

    test(path.name, async () => {
      const code = await Bun.file(filePath).text();
      const actual = hljs.highlight(code, {
        language: "unison",
        ignoreIllegals: false,
      });
      expect(actual.illegal).toBe(false);

      const expected = await Bun.file(toExpectedPath(path)).text();
      expect(actual.value.trim()).toBe(expected.trim());
    });
  }
});
