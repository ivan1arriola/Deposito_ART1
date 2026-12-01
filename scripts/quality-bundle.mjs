import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { gzipSync } from "node:zlib";
import assert from "node:assert/strict";

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
    entry.isDirectory() ? files(join(dir, entry.name)) : [join(dir, entry.name)]
  );
}

const [baseDir, headDir] = process.argv.slice(2);
function measure(root) {
  const chunks = files(join(root, ".next/static/chunks")).filter((path) => path.endsWith(".js"));
  assert.ok(chunks.length, "No se encontraron bundles de JavaScript.");
  return chunks.reduce(
    (sum, path) => {
      const bytes = readFileSync(path);
      return {
        chunks: sum.chunks + 1,
        raw: sum.raw + bytes.length,
        gzip: sum.gzip + gzipSync(bytes).length,
      };
    },
    { chunks: 0, raw: 0, gzip: 0 }
  );
}
const base = measure(baseDir);
const head = measure(headDir);
const allowed = base.gzip + Math.max(50 * 1024, Math.ceil(base.gzip * 0.05));
const report = { base, head, allowed, difference: head.gzip - base.gzip };
writeFileSync("reports/bundle-budget.json", JSON.stringify(report, null, 2) + "\n");
console.log(report);
if (head.gzip > allowed) process.exitCode = 1;
