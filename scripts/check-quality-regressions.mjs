import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const testNames = new Set([
  "test",
  "it",
  "describe",
  "suite",
  "fit",
  "fdescribe",
  "xit",
  "xdescribe",
]);
const disabledNames = new Set(["skip", "todo", "fixme", "skipIf", "runIf"]);
const focusedNames = new Set(["fit", "fdescribe"]);
const skippedNames = new Set(["xit", "xdescribe"]);

function unwrap(node) {
  while (ts.isParenthesizedExpression(node)) node = node.expression;
  return node;
}

function chain(node) {
  if (ts.isIdentifier(node)) return [node.text];
  if (ts.isPropertyAccessExpression(node)) return [...chain(node.expression), node.name.text];
  if (ts.isElementAccessExpression(node) && ts.isStringLiteral(node.argumentExpression)) {
    return [...chain(node.expression), node.argumentExpression.text];
  }
  if (ts.isCallExpression(node)) return chain(node.expression);
  return [];
}

function inspect(path, content, mode) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const findings = [];
  const names = new Set(testNames);
  for (const statement of source.statements) {
    if (!ts.isImportDeclaration(statement)) continue;
    if (!["vitest", "@playwright/test"].includes(statement.moduleSpecifier.text)) continue;
    const bindings = statement.importClause?.namedBindings;
    if (!bindings || !ts.isNamedImports(bindings)) continue;
    for (const item of bindings.elements) {
      if (testNames.has((item.propertyName ?? item.name).text)) names.add(item.name.text);
    }
  }
  function record(rule, node) {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    findings.push({ rule, line });
  }
  function visit(node) {
    if (mode === "tests" && ts.isCallExpression(node)) {
      const [root, ...modifiers] = chain(node.expression);
      // Count the modifier call once, not also the outer invocation of test.each/skipIf.
      if (names.has(root) && !ts.isCallExpression(node.expression)) {
        if (focusedNames.has(root) || modifiers.includes("only")) record("focused-test", node);
        if (skippedNames.has(root) || modifiers.some((name) => disabledNames.has(name))) {
          record("disabled-test", node);
        }
      }
    }
    if (mode === "types" && ts.isAsExpression(node)) {
      const inner = unwrap(node.expression);
      if (
        ts.isAsExpression(inner) &&
        [ts.SyntaxKind.UnknownKeyword, ts.SyntaxKind.AnyKeyword].includes(inner.type.kind)
      ) {
        record("double-assertion", node);
      }
    }
    if (mode === "types" && ts.isNonNullExpression(node)) record("non-null-assertion", node);
    ts.forEachChild(node, visit);
  }
  visit(source);
  return findings;
}

function files(ref, mode) {
  return git("ls-tree", "-r", "--name-only", "-z", ref)
    .split("\0")
    .filter((path) =>
      mode === "tests"
        ? /^tests\/.*\.[cm]?[jt]sx?$/.test(path)
        : /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/")
    );
}

function compare(current, previous) {
  const counts = new Map();
  for (const { rule } of previous) counts.set(rule, (counts.get(rule) ?? 0) + 1);
  return current.filter(({ rule }) => {
    if (rule === "focused-test") return true;
    const remaining = counts.get(rule) ?? 0;
    counts.set(rule, Math.max(0, remaining - 1));
    return remaining === 0;
  });
}

function selfTest() {
  const sample =
    'import { test as prueba } from "vitest"; prueba.only("a", fn); test.skip("b", fn);';
  assert.deepEqual(
    inspect("tests/a.test.ts", sample, "tests").map(({ rule }) => rule),
    ["focused-test", "disabled-test"]
  );
  const modifiers = 'test.describe.only("a", fn); it["skip"]("b", fn); test.skipIf(true)("c", fn);';
  assert.equal(inspect("tests/a.test.ts", modifiers, "tests").length, 3);
  assert.equal(
    inspect("tests/a.test.ts", '// test.only("a", fn)\nit("ok", fn);', "tests").length,
    0
  );
  const types = "const x = value as unknown as string; const y = value!;";
  assert.deepEqual(
    inspect("src/a.ts", types, "types").map(({ rule }) => rule),
    ["double-assertion", "non-null-assertion"]
  );
  assert.equal(inspect("src/a.ts", "const x = value as string;", "types").length, 0);
  const existing = [{ rule: "disabled-test", line: 1 }];
  assert.equal(compare(existing, existing).length, 0);
  assert.equal(compare([...existing, ...existing], existing).length, 1);
  const focused = [{ rule: "focused-test", line: 1 }];
  assert.equal(compare(focused, focused).length, 1);
  console.log("Pruebas de integridad y seguridad de tipos: OK.");
}

function run(mode, base) {
  if (!["tests", "types"].includes(mode) || !/^[0-9a-f]{40}$/i.test(base ?? "")) {
    throw new Error("Uso: node scripts/check-quality-regressions.mjs tests|types SHA_BASE");
  }
  const previousFiles = new Set(files(base, mode));
  let debt = 0;
  let failures = 0;
  for (const path of files("HEAD", mode)) {
    const current = inspect(path, readFileSync(path, "utf8"), mode);
    const previous = previousFiles.has(path)
      ? inspect(path, git("show", base + ":" + path), mode)
      : [];
    debt += current.length;
    for (const item of compare(current, previous)) {
      console.error(path + ":" + item.line + " [" + item.rule + "]");
      failures++;
    }
  }
  console.log("Control " + mode + ": " + debt + " hallazgos; " + failures + " regresiones.");
  if (failures) process.exitCode = 1;
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  run(process.argv[2], process.argv[3]);
}
