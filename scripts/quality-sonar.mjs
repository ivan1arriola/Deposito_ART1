import { createRequire } from "node:module";
import { join } from "node:path";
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
const result = await eslint.lintFiles(["src/**/*.ts", "src/**/*.tsx"]);
const findings = result.flatMap((file) =>
  file.messages
    .filter((message) => message.ruleId === "sonarjs/cognitive-complexity" || message.fatal)
    .map((message) => ({
      file: file.filePath,
      line: message.line,
      message: message.message,
      fatal: Boolean(message.fatal),
    }))
);
writeFileSync("reports/cognitive-complexity.json", JSON.stringify(findings, null, 2) + "\n");
console.log("Hallazgos de complejidad cognitiva: " + findings.length);
if (findings.some((finding) => finding.fatal)) process.exitCode = 1;
