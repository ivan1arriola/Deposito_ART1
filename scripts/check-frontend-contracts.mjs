import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import ts from "typescript";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const paths = (ref) =>
  git("ls-tree", "-r", "--name-only", "-z", ref)
    .split("\0")
    .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"));

function inspect(path, text) {
  const source = ts.createSourceFile(path, text, ts.ScriptTarget.Latest, true);
  const findings = [];
  const ui =
    /^src\/(?:app\/)?components\//.test(path) &&
    !/^src\/(?:components\/ui|app\/components\/print)\//.test(path);
  const contract =
    /^src\/(?:app\/)?components\/.*\.tsx?$/.test(path) &&
    !/(?:^|\/)index\.tsx?$/.test(path) &&
    !path.startsWith("src/app/components/print/");
  const record = (rule, node, detail) =>
    findings.push({
      path,
      rule,
      detail,
      line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
    });

  function visit(node) {
    if (ui && (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node))) {
      const name = node.tagName.getText(source);
      const type = node.attributes.properties.find(
        (attribute) => ts.isJsxAttribute(attribute) && attribute.name.getText(source) === "type"
      );
      const special =
        type &&
        ts.isJsxAttribute(type) &&
        type.initializer &&
        ts.isStringLiteral(type.initializer) &&
        ["hidden", "file", "radio", "checkbox"].includes(type.initializer.text);
      if (name === "button" || name === "select" || (name === "input" && !special)) {
        record("native-control", node, name);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);

  if (contract) {
    const exported = source.statements.filter(
      (node) =>
        (ts.isFunctionDeclaration(node) ||
          ts.isClassDeclaration(node) ||
          ts.isInterfaceDeclaration(node) ||
          ts.isTypeAliasDeclaration(node) ||
          ts.isVariableStatement(node)) &&
        node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)
    );
    for (const declaration of exported.slice(1)) {
      record("multiple-public-contracts", declaration, "export");
    }
  }
  return findings;
}

function regression(previous, current) {
  const counts = new Map();
  const key = ({ path, rule, detail }) => JSON.stringify([path, rule, detail]);
  for (const item of previous) counts.set(key(item), (counts.get(key(item)) ?? 0) + 1);
  return current.filter((item) => {
    const id = key(item);
    const count = counts.get(id) ?? 0;
    if (!count) return true;
    counts.set(id, count - 1);
    return false;
  });
}

function selfTest() {
  const path = "src/app/components/views/Example.tsx";
  const input = 'export function A() { return <button type="button" />; } export type B = string;';
  const result = inspect(path, input);
  assert.deepEqual(
    result.map((item) => item.rule),
    ["native-control", "multiple-public-contracts"]
  );
  assert.equal(inspect(path, "export function A() { return <Button />; }").length, 0);
  assert.equal(inspect(path, 'const x = "<button />";').length, 0);
  assert.equal(inspect(path, 'const x = <input type="file" />;').length, 0);
  assert.equal(inspect("src/components/ui/Button.tsx", "const x = <button />;").length, 0);
  assert.equal(regression(result, result).length, 0);
  assert.equal(regression(result, [...result, ...result]).length, 2);
  assert.equal(regression([], result).length, 2);
}

selfTest();
const base = process.argv[2];
if (!/^[0-9a-f]{40}$/i.test(base ?? "")) throw new Error("Se requiere SHA base.");
const previousPaths = new Set(paths(base));
const previous = [...previousPaths].flatMap((path) =>
  inspect(path, git("show", base + ":" + path))
);
const current = paths("HEAD").flatMap((path) => inspect(path, git("show", "HEAD:" + path)));
const failures = regression(previous, current);
for (const finding of failures) {
  console.error(finding.path + ":" + finding.line + " " + finding.rule + " " + finding.detail);
}
console.log("Candidatos existentes: " + current.length + "; regresiones: " + failures.length);
if (failures.length) process.exitCode = 1;
