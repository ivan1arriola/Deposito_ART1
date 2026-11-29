import { createRequire } from "node:module";
import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { join, relative } from "node:path";
import { writeFileSync } from "node:fs";
import { ESLint } from "eslint";
import nextTs from "eslint-config-next/typescript";

const root = process.env.QUALITY_SONAR_DIR;
if (!root) throw new Error("Falta QUALITY_SONAR_DIR.");
const requireTool = createRequire(join(root, "package.json"));
const sonar = requireTool("eslint-plugin-sonarjs");
const eslint = new ESLint({
  overrideConfigFile: true,
  overrideConfig: [
    ...nextTs,
    { ignores: ["src/generated/**"] },
    {
      files: ["src/**/*.ts", "src/**/*.tsx"],
      plugins: { sonarjs: sonar },
      rules: { "sonarjs/cognitive-complexity": ["warn", 15] },
    },
  ],
});
function collect(result) {
  return result.flatMap((file) =>
    file.messages
      .filter((message) => message.ruleId === "sonarjs/cognitive-complexity" || message.fatal)
      .map((message) => ({
        file: relative(process.cwd(), file.filePath),
        line: message.line,
        message: message.message,
        fatal: Boolean(message.fatal),
      }))
  );
}

function scores(findings) {
  const files = new Map();
  for (const finding of findings) {
    assert.ok(!finding.fatal, "Error de análisis: " + finding.file + ": " + finding.message);
    const match = /Cognitive Complexity from (\d+) to the (\d+) allowed/i.exec(finding.message);
    assert.ok(match, "Diagnóstico SonarJS no reconocido: " + finding.message);
    const score = Number(match[1]);
    const list = files.get(finding.file) ?? [];
    list.push(score);
    files.set(finding.file, list);
  }
  for (const list of files.values()) list.sort((a, b) => b - a);
  return files;
}

function compare(base, head) {
  const previous = scores(base);
  const current = scores(head);
  const regressions = [];
  for (const [file, values] of current) {
    const allowed = previous.get(file) ?? [];
    for (const [index, after] of values.entries()) {
      const before = allowed[index] ?? 15;
      if (after > before) regressions.push({ file, before, after });
    }
  }
  return regressions;
}

function sample(...values) {
  return values.map((value) => ({
    file: "src/example.ts",
    message:
      "Refactor this function to reduce its Cognitive Complexity from " +
      value +
      " to the 15 allowed.",
    fatal: false,
  }));
}

assert.deepEqual(compare(sample(25, 20), sample(24, 20)), []);
assert.equal(compare(sample(25), sample(26)).length, 1);
assert.equal(compare(sample(25), sample(24, 16)).length, 1);
assert.equal(compare([], sample(16)).length, 1);
assert.throws(() => scores([{ file: "x", fatal: true, message: "parse error" }]));

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const base = process.argv[2];
assert.match(base ?? "", /^[0-9a-f]{40}$/i);
const result = await eslint.lintFiles(["src/**/*.ts", "src/**/*.tsx"]);
const findings = collect(result);
writeFileSync("reports/cognitive-complexity.json", JSON.stringify(findings, null, 2) + "\n");
const basePaths = git("ls-tree", "-r", "--name-only", "-z", base)
  .split("\0")
  .filter((path) => /^src\/.*\.tsx?$/.test(path) && !path.startsWith("src/generated/"));
const previous = [];
for (const path of basePaths) {
  const source = git("show", base + ":" + path);
  previous.push(...collect(await eslint.lintText(source, { filePath: path })));
}
const regressions = compare(previous, findings);
writeFileSync(
  "reports/cognitive-complexity-regressions.json",
  JSON.stringify({ previous, regressions }, null, 2) + "\n"
);
console.log("Hallazgos de complejidad cognitiva: " + findings.length);
console.log("Regresiones de complejidad cognitiva: " + regressions.length);
for (const entry of regressions) console.error(JSON.stringify(entry));
if (regressions.length) process.exitCode = 1;
