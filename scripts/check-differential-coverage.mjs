import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";
import ts from "typescript";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
function addedLines(diff) {
  const lines = new Set();
  for (const match of diff.matchAll(/^@@ .* \+(\d+)(?:,(\d+))? @@/gm)) {
    const start = Number(match[1]);
    const length = match[2] === undefined ? 1 : Number(match[2]);
    for (let line = start; line < start + length; line++) lines.add(line);
  }
  return lines;
}

function measuredLines(file) {
  const lines = new Map();
  for (const [id, statement] of Object.entries(file.statementMap)) {
    const line = statement.start.line;
    lines.set(line, (lines.get(line) ?? true) && file.s[id] > 0);
  }
  return lines;
}

function hasRuntimeContent(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  return source.statements.some((node) => {
    if (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) return false;
    if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.DeclareKeyword)) {
      return false;
    }
    if (ts.isImportDeclaration(node)) {
      const clause = node.importClause;
      if (clause?.isTypeOnly) return false;
      const bindings = clause?.namedBindings;
      if (
        clause &&
        !clause.name &&
        bindings &&
        ts.isNamedImports(bindings) &&
        bindings.elements.length > 0 &&
        bindings.elements.every((element) => element.isTypeOnly)
      ) {
        return false;
      }
    }
    if (ts.isExportDeclaration(node)) {
      if (node.isTypeOnly) return false;
      const clause = node.exportClause;
      if (clause && ts.isNamedExports(clause)) {
        if (clause.elements.length === 0 && !node.moduleSpecifier) return false;
        if (clause.elements.length > 0 && clause.elements.every((element) => element.isTypeOnly)) {
          return false;
        }
      }
    }
    return !ts.isEmptyStatement(node);
  });
}

function hasInstrumentation(file) {
  return (
    Object.keys(file?.statementMap ?? {}).length > 0 ||
    Object.keys(file?.fnMap ?? {}).length > 0 ||
    Object.keys(file?.branchMap ?? {}).length > 0
  );
}

assert.equal(hasRuntimeContent("src/a.ts", "export type A = string;"), false);
assert.equal(hasRuntimeContent("src/a.ts", 'import type { A } from "./a";'), false);
assert.equal(hasRuntimeContent("src/a.ts", 'import { type A } from "./a";'), false);
assert.equal(hasRuntimeContent("src/a.ts", 'export { type A } from "./a";'), false);
assert.equal(hasRuntimeContent("src/a.ts", "declare const a: string; export {};"), false);
assert.equal(hasRuntimeContent("src/a.ts", 'import "./setup";'), true);
assert.equal(hasRuntimeContent("src/a.ts", "export const a = 1;"), true);
assert.equal(hasRuntimeContent("src/a.tsx", "export function A() { return <div />; }"), true);
assert.equal(hasInstrumentation(undefined), false);
assert.equal(hasInstrumentation({ statementMap: {} }), false);
assert.equal(hasInstrumentation({ fnMap: { a: {} } }), true);

assert.deepEqual([...addedLines("@@ -2,0 +3,2 @@\n@@ -9 +11,0 @@")], [3, 4]);
assert.deepEqual(
  [...measuredLines({ statementMap: { a: { start: { line: 3 } } }, s: { a: 0 } })],
  [[3, false]]
);
const [base, input] = process.argv.slice(2);
assert.match(base ?? "", /^[0-9a-f]{40}$/i);
const coverage = JSON.parse(readFileSync(input, "utf8"));
const files = new Map(
  Object.entries(coverage).map(([name, data]) => [relative(process.cwd(), name), data])
);
const changed = git(
  "diff",
  "--name-only",
  "-z",
  "--diff-filter=AM",
  "--no-renames",
  base,
  "HEAD",
  "--",
  "src"
)
  .split("\0")
  .filter(
    (path) => /\.tsx?$/.test(path) && !path.startsWith("src/generated/") && !path.endsWith(".d.ts")
  );
const areas = {};
for (const [name, file] of files) {
  const area = name.split("/").slice(0, 3).join("/");
  const stat = (areas[area] ??= { lines: 0, covered: 0 });
  for (const covered of measuredLines(file).values()) {
    stat.lines++;
    if (covered) stat.covered++;
  }
}
let total = 0;
let covered = 0;
const unmeasured = [];
const typeOnly = [];
const uncovered = [];
for (const path of changed) {
  const file = files.get(path);
  if (!hasInstrumentation(file)) {
    const source = git("show", "HEAD:" + path);
    if (hasRuntimeContent(path, source)) unmeasured.push(path);
    else typeOnly.push(path);
    continue;
  }
  const lines = addedLines(git("diff", "--unified=0", "--no-color", base, "HEAD", "--", path));
  for (const [line, hit] of measuredLines(file)) {
    if (!lines.has(line)) continue;
    total++;
    if (hit) covered++;
    else uncovered.push(path + ":" + line);
  }
}
const percentage = total ? (covered / total) * 100 : null;
const result = { total, covered, percentage, unmeasured, typeOnly, uncovered, areas };
writeFileSync("reports/coverage-differential.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
if (percentage !== null && percentage < 90) process.exitCode = 1;
if (unmeasured.length) {
  console.error("Archivos ejecutables modificados sin instrumentación: " + unmeasured.length);
  for (const path of unmeasured) console.error(path);
  process.exitCode = 1;
}
