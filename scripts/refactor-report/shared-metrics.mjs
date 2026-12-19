import { countMatches, round, safeDivide } from "./metric-primitives.mjs";
import { extractFunctions } from "./source-structure.mjs";

export function computeSharedMetrics(filePath, text) {
  const rawLines = text.split(/\r?\n/);
  const lines = rawLines.map((line) => line.trimEnd());
  const nonEmptyLines = lines.filter((line) => line.trim().length > 0);

  const commentLines = lines.filter((line) => {
    const trimmed = line.trim();
    return trimmed.startsWith("//") || trimmed.startsWith("/*") || trimmed.startsWith("*");
  });

  const maxLineLength = lines.reduce((max, line) => Math.max(max, line.length), 0);
  const todoCount = countMatches(text, /\b(TODO|FIXME|HACK|REFACTOR)\b/gi);
  const anyCount = countMatches(text, /\bany\b/g);
  const consoleCount = countMatches(text, /\bconsole\.(log|warn|error|info|debug)\b/g);

  const importMatches = text.match(/^import\s.+from\s+['"].+['"];?/gm) ?? [];
  const internalImports = importMatches.filter((line) => /from\s+['"](\.|@\/)/.test(line)).length;
  const externalImports = importMatches.length - internalImports;

  const complexityText = text.replace(/\?\./g, "").replace(/\?\?/g, "");

  const branchPoints = countMatches(
    complexityText,
    /\b(if|else\s+if|for|while|switch|case|catch)\b/g
  );
  const ternaryPoints = countMatches(complexityText, /\?/g);
  const logicalPoints = countMatches(complexityText, /&&|\|\|/g);
  const complexityEstimate =
    1 + branchPoints + Math.floor(ternaryPoints / 2) + Math.floor(logicalPoints / 3);

  let depth = 0;
  let maxDepth = 0;
  for (const char of text) {
    if (char === "{") {
      depth += 1;
      if (depth > maxDepth) {
        maxDepth = depth;
      }
    } else if (char === "}") {
      depth = Math.max(0, depth - 1);
    }
  }

  const normalizedLines = nonEmptyLines
    .map((line) => line.replace(/\s+/g, " ").trim())
    .filter(
      (line) =>
        line.length >= 16 &&
        !line.startsWith("import ") &&
        !line.startsWith("export ") &&
        !line.startsWith("//")
    );

  const frequencies = new Map();
  for (const line of normalizedLines) {
    frequencies.set(line, (frequencies.get(line) ?? 0) + 1);
  }

  let duplicatedLines = 0;
  for (const count of frequencies.values()) {
    if (count > 1) {
      duplicatedLines += count;
    }
  }

  const duplicationRatio = safeDivide(duplicatedLines, normalizedLines.length);
  const functionList = extractFunctions(text);
  const exportCount = countMatches(
    text,
    /\bexport\s+(?:default\s+)?(?:const|let|function|class|type|interface)\b/g
  );

  return {
    filePath,
    loc: nonEmptyLines.length,
    commentRatio: round(safeDivide(commentLines.length, nonEmptyLines.length)),
    maxLineLength,
    todoCount,
    anyCount,
    consoleCount,
    internalImports,
    externalImports,
    importCount: importMatches.length,
    complexityEstimate,
    maxDepth,
    duplicationRatio: round(duplicationRatio),
    functionCount: functionList.length,
    exportCount,
    topFunctions: functionList.slice(0, 12),
  };
}
