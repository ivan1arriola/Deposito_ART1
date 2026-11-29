import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

function advisories(report) {
  assert.ok(!report.error && report.vulnerabilities, "npm audit no devolvió un informe válido.");
  const result = new Set();
  for (const [name, vulnerability] of Object.entries(report.vulnerabilities)) {
    if (!["high", "critical"].includes(vulnerability.severity)) continue;
    for (const via of vulnerability.via) {
      const id = typeof via === "string" ? via : (via.source ?? via.url ?? via.title);
      result.add(JSON.stringify([name, vulnerability.severity, id]));
    }
  }
  return result;
}

assert.deepEqual(
  [...advisories({ vulnerabilities: { test: { severity: "high", via: [{ source: 1 }] } } })],
  ['["test","high",1]']
);
assert.throws(() => advisories({ error: "registry unavailable" }));
const read = (name) => JSON.parse(readFileSync("reports/npm-audit-" + name + ".json", "utf8"));
const previous = advisories(read("base"));
const current = advisories(read("head"));
const added = [...current].filter((id) => !previous.has(id));
console.log("Advisories altos/críticos actuales: " + current.size);
console.log("Advisories nuevos: " + added.length);
for (const id of added) console.error(id);
if (added.length) process.exitCode = 1;
