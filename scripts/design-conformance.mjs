import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import ts from "typescript";

const rules = {
  weight: /(?:^|:)font-(?:medium|bold|extrabold|black|light|thin|extralight)$/,
  gradient: /(?:^|:)bg-(?:gradient-to-|linear(?:-|$)|\[linear-gradient)/,
  shadow: /(?:^|:)shadow-(?:xl|2xl)$/,
  radius: /(?:^|:)rounded-(?:2xl|3xl)$/,
  smallText: /(?:^|:)text-xs$/,
};

function inspect(path, content) {
  const source = ts.createSourceFile(path, content, ts.ScriptTarget.Latest, true);
  const findings = [];

  function check(value, node) {
    const line = source.getLineAndCharacterOfPosition(node.getStart(source)).line + 1;
    for (const token of value.split(/\s+/)) {
      for (const [rule, pattern] of Object.entries(rules)) {
        if (pattern.test(token)) findings.push({ path, line, rule, token });
      }
    }
  }

  function visit(node) {
    if (ts.isStringLiteral(node) || ts.isNoSubstitutionTemplateLiteral(node)) {
      check(node.text, node);
    }
    if (
      node.kind === ts.SyntaxKind.TemplateHead ||
      node.kind === ts.SyntaxKind.TemplateMiddle ||
      node.kind === ts.SyntaxKind.TemplateTail
    ) {
      check(node.text, node);
    }
    ts.forEachChild(node, visit);
  }

  visit(source);
  return findings;
}

function trackedFiles() {
  return execFileSync("git", ["ls-files", "-z"], { encoding: "utf8" })
    .split("\0")
    .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"))
    .sort();
}

function report() {
  const paths = trackedFiles();
  const findings = paths.flatMap((path) => inspect(path, readFileSync(path, "utf8")));
  const counts = Object.fromEntries(
    Object.keys(rules).map((rule) => [rule, findings.filter((item) => item.rule === rule).length])
  );
  return {
    schemaVersion: 1,
    commit: execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" }).trim(),
    filesScanned: paths.length,
    counts,
    findings,
  };
}

function selfTest() {
  const input = [
    "// font-black",
    'const ok = "font-semibold rounded-md";',
    'const bad = "sm:font-bold bg-linear-to-b shadow-2xl rounded-3xl text-xs";',
    'const conditional = value ? "hover:font-medium" : "font-black";',
  ].join("\n");
  const findings = inspect("src/test.tsx", input);
  assert.deepEqual(
    findings.map(({ rule }) => rule),
    ["weight", "gradient", "shadow", "radius", "smallText", "weight", "weight"]
  );
  assert.equal(inspect("src/test.tsx", 'const x = "font-normal text-base";').length, 0);
  console.log("Pruebas del diagnóstico de diseño: OK.");
}

if (process.argv.includes("--self-test")) {
  selfTest();
} else {
  const result = report();
  const index = process.argv.indexOf("--out");
  if (index !== -1) {
    const out = process.argv[index + 1];
    if (!out) throw new Error("Falta la ruta de salida.");
    mkdirSync(dirname(out), { recursive: true });
    writeFileSync(out, JSON.stringify(result, null, 2) + "\n");
  }
  console.log("## Diagnóstico de conformidad visual (piloto)");
  console.log("");
  console.log("Archivos analizados: " + result.filesScanned);
  console.log("");
  console.log("| Regla | Candidatos |");
  console.log("| --- | ---: |");
  for (const [rule, count] of Object.entries(result.counts)) {
    console.log("| " + rule + " | " + count + " |");
  }
}
