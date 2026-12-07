import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import ts from "typescript";

const attributes = new Set(["alt", "aria-label", "description", "label", "placeholder", "title"]);
const terminology = new Map([
  ["Vista Previa", "Vista previa"],
  ["Unidad Completa", "Unidad completa"],
]);
const allowed = "src/lib/spanish-text.ts";

function inspect(path, content) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const findings = [];
  const segments = [];
  function location(node) {
    const { line, character } = source.getLineAndCharacterOfPosition(node.getStart(source));
    return { path, line: line + 1, column: character + 1 };
  }
  function addText(node, value) {
    if (!value.trim()) return;
    segments.push({ ...location(node), value });
    for (const [term, suggestion] of terminology) {
      if (value.includes(term)) {
        findings.push({ ...location(node), rule: "terminology", suggestion });
      }
    }
  }
  function expression(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      addText(node, node.text);
    } else if (ts.isConditionalExpression(node)) {
      expression(node.whenTrue);
      expression(node.whenFalse);
    } else if (ts.isTemplateExpression(node)) {
      addText(node.head, node.head.text);
      for (const span of node.templateSpans) addText(span.literal, span.literal.text);
    } else if (ts.isParenthesizedExpression(node)) {
      expression(node.expression);
    }
  }
  function visit(node) {
    if (ts.isJsxText(node)) {
      addText(node, node.getText(source));
    } else if (ts.isJsxAttribute(node) && attributes.has(node.name.getText(source))) {
      if (node.initializer && ts.isJsxExpression(node.initializer)) {
        if (node.initializer.expression) expression(node.initializer.expression);
      } else if (node.initializer) {
        expression(node.initializer);
      }
    } else if (ts.isJsxExpression(node) && !ts.isJsxAttribute(node.parent) && node.expression) {
      expression(node.expression);
    }
    if (path !== allowed && ts.isCallExpression(node)) {
      const method = node.expression;
      if (ts.isPropertyAccessExpression(method) && method.name.text === "normalize") {
        const form = node.arguments[0];
        if (form && ts.isStringLiteral(form) && ["NFD", "NFKD"].includes(form.text)) {
          findings.push({ ...location(node), rule: "decomposition", suggestion: allowed });
        }
      }
      if (
        ts.isPropertyAccessExpression(method) &&
        ["replace", "replaceAll"].includes(method.name.text)
      ) {
        const [pattern, replacement] = node.arguments;
        if (
          pattern &&
          ts.isRegularExpressionLiteral(pattern) &&
          /\\u0300|\\p\{(?:M|Mark|Diacritic)\}/u.test(pattern.text) &&
          replacement &&
          ts.isStringLiteral(replacement) &&
          replacement.text === ""
        ) {
          findings.push({ ...location(node), rule: "strip-marks", suggestion: allowed });
        }
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
  return { findings, segments };
}

function selfTest() {
  const fixture = [
    'const route = "/prestamos";',
    'const props = { title: "Internal" };',
    'const view = <button title="Vista " aria-label={ready ? "Abrir" : "Cerrar"}>Texto</button>;',
    'const css = <div className="font-bold" data-id="ABC" />;',
    'const result = value.normalize("NF" + "D");',
  ].join("\n");
  const output = inspect("src/sample.tsx", fixture);
  assert.deepEqual(
    output.segments.map((segment) => segment.value),
    ["Vista ", "Abrir", "Cerrar", "Texto"]
  );
  const normalize = 'value.normalize("' + "N" + 'FD")';
  assert.equal(inspect("src/sample.ts", normalize).findings[0].rule, "decomposition");
  assert.equal(inspect(allowed, normalize).findings.length, 0);
  const mark = "value.replace(/" + "\\u" + '0300/g, "")';
  assert.equal(inspect("src/sample.ts", mark).findings[0].rule, "strip-marks");
  const label = "Vista " + "Previa";
  assert.equal(
    inspect("src/sample.tsx", "<button>" + label + "</button>").findings[0].rule,
    "terminology"
  );
  assert.equal(inspect("src/sample.tsx", 'const x = "' + label + '";').findings.length, 0);
  console.log("Pruebas del analizador de texto: OK.");
}

function inventory() {
  const paths = execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"))
    .sort();
  const results = paths.map((path) => inspect(path, readFileSync(path, "utf8")));
  return {
    schemaVersion: 1,
    filesScanned: paths.length,
    findings: results.flatMap((result) => result.findings),
    segments: results.flatMap((result) => result.segments),
  };
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const result = inventory();
  const index = process.argv.indexOf("--out");
  if (index !== -1) {
    const path = process.argv[index + 1];
    if (!path) throw new Error("Falta la ruta del informe.");
    mkdirSync(dirname(path), { recursive: true });
    writeFileSync(path, JSON.stringify(result, null, 2) + "\n");
  }
  if (process.argv.includes("--corpus")) {
    console.log(result.segments.map(({ value }) => value.replace(/\s+/g, " ")).join("\n"));
  } else {
    const findings = process.argv.includes("--terminology")
      ? result.findings.filter(({ rule }) => rule === "terminology")
      : result.findings;
    console.log("## Calidad de texto (diagnóstico)");
    console.log("Archivos: " + result.filesScanned);
    console.log("Segmentos visibles: " + result.segments.length);
    console.log("Hallazgos: " + findings.length);
    for (const item of findings) {
      console.log(item.path + ":" + item.line + ":" + item.column + " " + item.rule);
    }
  }
}
