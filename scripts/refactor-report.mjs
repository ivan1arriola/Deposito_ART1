#!/usr/bin/env node

import { promises as fs } from "node:fs";
import path from "node:path";
import { formatMarkdownBacklog, formatReport } from "./refactor-report-format.mjs";

import { summarize, buildFolderBacklog } from "./refactor-report/aggregate.mjs";
import { computeMetrics } from "./refactor-report/analyze-file.mjs";

const DEFAULT_TARGETS = ["src", "lib", "scripts"];
const CODE_EXTENSIONS = new Set([".ts", ".tsx", ".js", ".jsx", ".mjs", ".cjs"]);
const IGNORE_DIRS = new Set(["node_modules", ".next", ".git", "out", "build", "dist", "coverage"]);
const IGNORE_FILE_PATTERNS = [/\.d\.ts$/i, /\.test\./i, /\.spec\./i, /\.stories\./i];
const IGNORE_PATH_PATTERNS = [
  /^src\/generated\/prisma\//i,
  /(^|\/)__generated__(\/|$)/i,
  /(^|\/)generated(\/|$)/i,
];

function parseArgs(argv) {
  const options = {
    targets: DEFAULT_TARGETS,
    top: 20,
    format: "table",
    out: null,
    markdownOut: null,
    failOnHighRisk: false,
    includeTests: false,
  };

  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];

    if (arg === "--targets") {
      const value = argv[i + 1] ?? "";
      options.targets = value
        .split(",")
        .map((item) => item.trim())
        .filter(Boolean);
      i += 1;
      continue;
    }

    if (arg === "--top") {
      const value = Number(argv[i + 1]);
      if (Number.isFinite(value) && value > 0) {
        options.top = Math.floor(value);
      }
      i += 1;
      continue;
    }

    if (arg === "--format") {
      const value = (argv[i + 1] ?? "table").toLowerCase();
      options.format = value === "json" ? "json" : "table";
      i += 1;
      continue;
    }

    if (arg === "--out") {
      options.out = argv[i + 1] ?? null;
      i += 1;
      continue;
    }

    if (arg === "--markdown-out") {
      options.markdownOut = argv[i + 1] ?? null;
      i += 1;
      continue;
    }

    if (arg === "--fail-on-high-risk") {
      options.failOnHighRisk = true;
      continue;
    }

    if (arg === "--include-tests") {
      options.includeTests = true;
      continue;
    }
  }

  return options;
}

async function pathExists(filePath) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function collectFiles(targetPath, rootDir, options, files = []) {
  const absoluteTarget = path.resolve(rootDir, targetPath);
  if (!(await pathExists(absoluteTarget))) {
    return files;
  }

  const entries = await fs.readdir(absoluteTarget, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.name.startsWith(".")) {
      continue;
    }

    const fullPath = path.join(absoluteTarget, entry.name);
    const relativePath = path.relative(rootDir, fullPath).replace(/\\/g, "/");

    if (IGNORE_PATH_PATTERNS.some((pattern) => pattern.test(relativePath))) {
      continue;
    }

    if (entry.isDirectory()) {
      if (IGNORE_DIRS.has(entry.name)) {
        continue;
      }
      await collectFiles(relativePath, rootDir, options, files);
      continue;
    }

    const extension = path.extname(entry.name).toLowerCase();
    if (!CODE_EXTENSIONS.has(extension)) {
      continue;
    }

    if (!options.includeTests && IGNORE_FILE_PATTERNS.some((pattern) => pattern.test(entry.name))) {
      continue;
    }

    files.push(relativePath);
  }

  return files;
}

async function writeOutputFile(rootDir, outputPath, content) {
  const absolutePath = path.resolve(rootDir, outputPath);
  await fs.mkdir(path.dirname(absolutePath), { recursive: true });
  await fs.writeFile(absolutePath, content, "utf8");
  return path.relative(rootDir, absolutePath).replace(/\\/g, "/");
}

async function main() {
  const options = parseArgs(process.argv.slice(2));
  const rootDir = process.cwd();

  const allFiles = [];
  for (const target of options.targets) {
    await collectFiles(target, rootDir, options, allFiles);
  }

  const uniqueFiles = Array.from(new Set(allFiles)).sort();
  const metrics = [];

  for (const filePath of uniqueFiles) {
    const absolutePath = path.resolve(rootDir, filePath);
    const content = await fs.readFile(absolutePath, "utf8");
    metrics.push(computeMetrics(filePath, content));
  }

  metrics.sort(
    (a, b) => b.riskScore - a.riskScore || b.loc - a.loc || a.filePath.localeCompare(b.filePath)
  );

  const summary = summarize(metrics);

  const report = {
    generatedAt: new Date().toISOString(),
    rulesVersion: 3,
    options,
    summary,
    hotspots: metrics,
  };

  const output = formatReport(report);

  if (options.out) {
    const written = await writeOutputFile(rootDir, options.out, output);
    console.log(`Reporte generado en: ${written}`);
  } else {
    process.stdout.write(output);
  }

  if (options.markdownOut) {
    const markdown = formatMarkdownBacklog(report, buildFolderBacklog(report.hotspots));
    const written = await writeOutputFile(rootDir, options.markdownOut, markdown);
    console.log(`Backlog markdown generado en: ${written}`);
  }

  const highRiskCount = metrics.filter(
    (item) => item.riskLevel === "ALTO" || item.riskLevel === "CRITICO"
  ).length;

  process.exitCode = options.failOnHighRisk && highRiskCount > 0 ? 2 : 0;
}

main().catch((error) => {
  console.log("No se pudo generar el reporte arquitectonico de refactorizacion.");
  console.log(error);
  process.exit(1);
});
