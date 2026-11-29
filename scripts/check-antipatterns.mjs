import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import ts from "typescript";

const base = process.argv[2];
if (!base || !/^[0-9a-f]{40}$/i.test(base)) {
  throw new Error("Se requiere el SHA base de comparación.");
}

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const files = (ref) =>
  git("ls-tree", "-r", "--name-only", "-z", ref)
    .split("\0")
    .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"));

function inspect(path, content) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const metrics = {
    lines: content.split(/\r?\n/).filter((line) => line.trim()).length,
    imports: 0,
    states: 0,
    effects: 0,
    longestFunction: 0,
    complexity: 0,
    nesting: 0,
    emptyCatches: 0,
    assertions: 0,
  };
  function visit(node, depth = 0, current = null) {
    if (ts.isImportDeclaration(node)) metrics.imports++;
    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(source).split(".").at(-1);
      if (name === "useState") metrics.states++;
      if (name === "useEffect") metrics.effects++;
    }
    if (ts.isAsExpression(node) && node.type.kind === ts.SyntaxKind.NeverKeyword) {
      metrics.assertions++;
    }
    if (ts.isCatchClause(node) && node.block.statements.length === 0) metrics.emptyCatches++;
    if (ts.isFunctionLike(node) && node.body) {
      const start = source.getLineAndCharacterOfPosition(node.getStart(source)).line;
      const end = source.getLineAndCharacterOfPosition(node.end).line;
      metrics.longestFunction = Math.max(metrics.longestFunction, end - start + 1);
      const local = { branches: 1 };
      ts.forEachChild(node, (child) => visit(child, 0, local));
      metrics.complexity = Math.max(metrics.complexity, local.branches);
      return;
    }
    const branch =
      ts.isIfStatement(node) ||
      ts.isIterationStatement(node, false) ||
      ts.isSwitchStatement(node) ||
      ts.isCatchClause(node) ||
      ts.isConditionalExpression(node);
    if (branch) {
      depth++;
      metrics.nesting = Math.max(metrics.nesting, depth);
    }
    if (
      current &&
      (branch ||
        ts.isCaseClause(node) ||
        (ts.isBinaryExpression(node) &&
          [
            ts.SyntaxKind.AmpersandAmpersandToken,
            ts.SyntaxKind.BarBarToken,
            ts.SyntaxKind.QuestionQuestionToken,
          ].includes(node.operatorToken.kind)))
    ) {
      current.branches++;
    }
    ts.forEachChild(node, (child) => visit(child, depth, current));
  }
  visit(source);
  return metrics;
}

const limits = {
  lines: 500,
  imports: 30,
  states: 12,
  effects: 8,
  longestFunction: 100,
  complexity: 20,
  nesting: 4,
  emptyCatches: 0,
  assertions: 0,
};

const previous = new Set(files(base));
const failures = [];
let debt = 0;
for (const path of files("HEAD")) {
  const now = inspect(path, readFileSync(path, "utf8"));
  const old = previous.has(path) ? inspect(path, git("show", `${base}:${path}`)) : {};
  for (const [metric, limit] of Object.entries(limits)) {
    const allowed = Math.max(limit, old[metric] ?? 0);
    if (now[metric] > limit) debt++;
    if (now[metric] > allowed) {
      failures.push(`${path}: ${metric} ${now[metric]} > ${allowed}`);
    }
  }
}
console.log(`Excesos sobre límites objetivo: ${debt}`);
for (const failure of failures) console.error(failure);
if (failures.length) process.exitCode = 1;
