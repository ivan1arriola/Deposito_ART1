import assert from "node:assert/strict";
import { readFileSync, writeFileSync } from "node:fs";

function metrics(report) {
  const { total, formats } = report.statistics ?? {};
  assert.ok(total && formats && typeof formats === "object", "Informe jscpd inválido");
  assert.ok(total.sources > 0, "jscpd no analizó archivos");
  const byFormat = Object.fromEntries(
    Object.entries(formats).map(([format, stats]) => [format, stats.total ?? stats])
  );
  return { ...byFormat, total };
}

function compare(base, head) {
  const previous = metrics(base);
  const current = metrics(head);
  const regressions = [];
  for (const [format, stats] of Object.entries(current)) {
    for (const key of ["clones", "duplicatedLines", "duplicatedTokens"]) {
      const before = previous[format]?.[key] ?? 0;
      const after = stats[key];
      assert.ok(Number.isInteger(before) && before >= 0, "Métrica base inválida: " + key);
      assert.ok(Number.isInteger(after) && after >= 0, "Métrica actual inválida: " + key);
      if (after > before) regressions.push({ format, metric: key, before, after });
    }
  }
  return regressions;
}

function sample(clones, duplicatedLines, duplicatedTokens) {
  const stats = { sources: 2, clones, duplicatedLines, duplicatedTokens };
  return { statistics: { total: stats, formats: { typescript: { sources: {}, total: stats } } } };
}

assert.deepEqual(compare(sample(2, 10, 100), sample(2, 10, 100)), []);
assert.deepEqual(compare(sample(2, 10, 100), sample(1, 8, 80)), []);
assert.equal(compare(sample(2, 10, 100), sample(2, 11, 100)).length, 2);
assert.equal(compare(sample(2, 10, 100), sample(3, 9, 90)).length, 2);
assert.throws(() => compare({}, sample(2, 10, 100)));

const [basePath, headPath] = process.argv.slice(2);
assert.ok(basePath && headPath, "Se requieren los informes base y actual");
const base = JSON.parse(readFileSync(basePath, "utf8"));
const head = JSON.parse(readFileSync(headPath, "utf8"));
const regressions = compare(base, head);
writeFileSync(
  "reports/duplication-regressions.json",
  JSON.stringify({ regressions, base: metrics(base), head: metrics(head) }, null, 2) + "\n"
);
console.log("Regresiones de duplicación: " + regressions.length);
for (const entry of regressions) console.error(JSON.stringify(entry));
if (regressions.length) process.exitCode = 1;
