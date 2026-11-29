import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFileSync, writeFileSync } from "node:fs";
import { relative } from "node:path";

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
const uncovered = [];
for (const path of changed) {
  const file = files.get(path);
  if (!file) {
    unmeasured.push(path);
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
const result = { total, covered, percentage, unmeasured, uncovered, areas };
writeFileSync("reports/coverage-differential.json", JSON.stringify(result, null, 2) + "\n");
console.log(JSON.stringify(result, null, 2));
if (percentage !== null && percentage < 90) process.exitCode = 1;
if (unmeasured.length) {
  console.log("Archivos sin mapa de cobertura: requieren revisión; no se declaran cubiertos.");
}
