import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import ts from "typescript";

const root = process.cwd();
const limits = { lines: 250, hooks: 200, states: 8, effects: 4, props: 15 };

function addOccurrence(groups, key, occurrence) {
  if (!groups.has(key)) groups.set(key, []);
  groups.get(key).push(occurrence);
}

function inspect(path, content, jsxGroups, styleGroups) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const row = {
    path,
    kind: /(^|\/)use[A-Z][^/]*\.tsx?$/.test(path)
      ? "hook"
      : /(^|\/)(page|layout|loading|error|not-found|template|default|global-error)\.tsx$/.test(path)
        ? "route"
        : "tsx",
    lines: content.split(/\r?\n/).filter((line) => line.trim()).length,
    states: 0,
    effects: 0,
    imports: [],
    contracts: [],
    httpCalls: 0,
    jsxElements: 0,
  };
  const occurrence = (node) => ({
    path,
    line: source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1,
  });

  function visit(node) {
    if (
      (ts.isImportDeclaration(node) || ts.isExportDeclaration(node)) &&
      node.moduleSpecifier &&
      ts.isStringLiteral(node.moduleSpecifier)
    ) {
      row.imports.push({
        specifier: node.moduleSpecifier.text,
        typeOnly: ts.isImportDeclaration(node)
          ? Boolean(node.importClause?.isTypeOnly)
          : node.isTypeOnly,
      });
    }

    if (ts.isCallExpression(node)) {
      const name = node.expression.getText(source).split(".").at(-1);
      if (name === "useState") row.states++;
      if (name === "useEffect") row.effects++;
      if (name === "fetch" || name === "api") row.httpCalls++;
    }

    if (
      (ts.isInterfaceDeclaration(node) || ts.isTypeAliasDeclaration(node)) &&
      /Props$/.test(node.name.text)
    ) {
      const members = ts.isInterfaceDeclaration(node)
        ? node.members
        : ts.isTypeLiteralNode(node.type)
          ? node.type.members
          : null;
      row.contracts.push({
        name: node.name.text,
        line: occurrence(node).line,
        declaredProps: members ? members.length : null,
      });
    }

    if (ts.isJsxElement(node) || ts.isJsxSelfClosingElement(node)) {
      row.jsxElements++;
      const signature = node.getText(source).replace(/\s+/g, " ").trim();
      if (signature.length >= 180) addOccurrence(jsxGroups, signature, occurrence(node));
    }

    if (
      ts.isJsxAttribute(node) &&
      node.name.getText(source) === "className" &&
      node.initializer &&
      ts.isStringLiteral(node.initializer)
    ) {
      const signature = node.initializer.text.trim().split(/\s+/).join(" ");
      if (signature.split(" ").length >= 6) {
        addOccurrence(styleGroups, signature, occurrence(node));
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return row;
}

function repeatedAcrossFiles(groups) {
  return [...groups.values()]
    .map((locations) => ({
      files: new Set(locations.map((item) => item.path)).size,
      occurrences: locations.length,
      locations,
    }))
    .filter((group) => group.files > 1)
    .sort((a, b) => b.files - a.files || b.occurrences - a.occurrences);
}

function findings(row) {
  const result = [];
  const lineLimit = row.kind === "hook" ? limits.hooks : limits.lines;
  for (const [name, actual, limit] of [
    ["lines", row.lines, lineLimit],
    ["states", row.states, limits.states],
    ["effects", row.effects, limits.effects],
  ]) {
    if (actual > limit) result.push({ metric: name, actual, limit });
  }
  for (const contract of row.contracts) {
    if (contract.declaredProps !== null && contract.declaredProps > limits.props) {
      result.push({
        metric: "props",
        contract: contract.name,
        actual: contract.declaredProps,
        limit: limits.props,
      });
    }
  }
  return result;
}

function trackedSources() {
  return execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"))
    .sort();
}

function collectInventory() {
  const paths = trackedSources();
  const pathSet = new Set(paths);
  const jsxGroups = new Map();
  const styleGroups = new Map();
  const rows = paths.map((path) =>
    inspect(path, readFileSync(path, "utf8"), jsxGroups, styleGroups)
  );
  const config = ts.readConfigFile("tsconfig.json", ts.sys.readFile);
  if (config.error) throw new Error("No se pudo leer tsconfig.json.");
  const parsed = ts.parseJsonConfigFileContent(config.config, ts.sys, root);
  const cache = ts.createModuleResolutionCache(root, (name) => name, parsed.options);
  const consumers = new Map();
  for (const row of rows) {
    for (const item of row.imports) {
      const target = ts.resolveModuleName(
        item.specifier,
        resolve(row.path),
        parsed.options,
        ts.sys,
        cache
      ).resolvedModule?.resolvedFileName;
      if (!target) continue;
      const path = relative(root, target).split(sep).join("/");
      if (pathSet.has(path)) {
        addOccurrence(consumers, path, { path: row.path, typeOnly: item.typeOnly });
      }
    }
  }

  const inventory = rows
    .filter((row) => row.path.endsWith(".tsx") || row.kind === "hook")
    .map((row) => ({
      ...row,
      directImporters: [
        ...new Set((consumers.get(row.path) ?? []).map((item) => item.path)),
      ].sort(),
      findings: findings(row),
    }))
    .sort((a, b) => b.findings.length - a.findings.length || b.lines - a.lines);
  return {
    schemaVersion: 1,
    commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    trackedSources: paths.length,
    inventory,
    jsxCandidates: repeatedAcrossFiles(jsxGroups),
    styleCandidates: repeatedAcrossFiles(styleGroups),
  };
}

function printSummary(report) {
  console.log("## Inventario de componentes y hooks");
  console.log("");
  console.log("- Archivos TS/TSX rastreados: " + report.trackedSources);
  console.log("- Archivos TSX y hooks inventariados: " + report.inventory.length);
  console.log("- Candidatos JSX repetidos entre archivos: " + report.jsxCandidates.length);
  console.log("- Grupos de clases repetidas entre archivos: " + report.styleCandidates.length);
  console.log("");
  console.log("| Archivo | Líneas útiles | Estados | Efectos | Alertas |");
  console.log("| --- | ---: | ---: | ---: | ---: |");
  for (const row of report.inventory.slice(0, 20)) {
    const cells = [row.path, row.lines, row.states, row.effects, row.findings.length];
    console.log(`| ${cells.join(" | ")} |`);
  }
}

function selfTest() {
  const jsx = new Map();
  const styles = new Map();
  const markup = '<section className="a b c d e f">' + "x".repeat(180) + "</section>";
  const source = [
    "interface ViewProps { a: string; b: number }",
    `function View() { useState(0); useEffect(() => {}); return (${markup}); }`,
  ].join("\n");
  const first = inspect("src/a.tsx", source, jsx, styles);
  inspect("src/b.tsx", source, jsx, styles);
  assert.equal(first.states, 1);
  assert.equal(first.effects, 1);
  assert.equal(first.contracts[0].declaredProps, 2);
  assert.equal(repeatedAcrossFiles(jsx)[0].files, 2);
  assert.equal(repeatedAcrossFiles(styles)[0].files, 2);
  assert.equal(findings({ ...first, lines: 251 }).length, 1);
  console.log("Pruebas del inventario: OK.");
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const report = collectInventory();
  const outIndex = process.argv.indexOf("--out");
  if (outIndex !== -1) {
    const out = process.argv[outIndex + 1];
    if (!out) throw new Error("Falta la ruta de salida.");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(report, null, 2) + "\n");
  }
  printSummary(report);
}
