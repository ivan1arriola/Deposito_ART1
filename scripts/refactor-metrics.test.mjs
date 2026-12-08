import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const entry = fileURLToPath(new URL("./refactor-metrics.mjs", import.meta.url));

function fixture(t) {
  const cwd = mkdtempSync(path.join(tmpdir(), "refactor-metrics-test-"));
  t.after(() => rmSync(cwd, { recursive: true, force: true }));
  const git = (...args) => {
    const result = spawnSync("git", args, { cwd, encoding: "utf8" });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout.trim();
  };
  git("init", "-q");
  mkdirSync(path.join(cwd, "src"));
  return {
    write(name, contents) {
      writeFileSync(path.join(cwd, "src", name), contents);
    },
    commit() {
      git("add", ".");
      git(
        "-c",
        "user.name=Fixture",
        "-c",
        "user.email=fixture@example.test",
        "commit",
        "-qm",
        "base"
      );
      return git("rev-parse", "HEAD");
    },
    run(...args) {
      return spawnSync(process.execPath, [entry, ...args], { cwd, encoding: "utf8" });
    },
  };
}

const alloc = (size) =>
  Array.from({ length: size }, (_, i) => `const fixture_${i} = ${i};`).join("\n") + "\n";
const branches = Array.from({ length: 76 }, () => "if (value) value += 1;").join("\n");
const high = alloc(680) + "function ejercicio(value) {\n" + branches + "\n}\n";

test("reports existing high risk and preserves strict absolute mode", (t) => {
  const f = fixture(t);
  f.write("large.js", high);
  const result = f.run("--fail-on-high-risk", "--format", "json");
  assert.equal(result.status, 2, result.stderr);
  assert.match(JSON.parse(result.stdout).hotspots[0].riskLevel, /ALTO|CRITICO/);
});

test("accepts unchanged debt or an improvement and blocks new high risk", (t) => {
  const f = fixture(t);
  f.write("large.js", high);
  const base = f.commit();
  assert.equal(f.run("--fail-on-high-risk", "--base", base).status, 0);
  f.write("large.js", alloc(20));
  assert.equal(f.run("--fail-on-high-risk", "--base", base).status, 0);
  f.write("new.js", high);
  const regression = f.run("--fail-on-high-risk", "--base", base);
  assert.equal(regression.status, 2, regression.stderr);
  assert.match(regression.stderr, /src\/new.js/);
});

test("rejects increased severity on an existing high-risk file", (t) => {
  const f = fixture(t);
  f.write("large.js", high);
  const base = f.commit();
  f.write("large.js", high + "// TODO: eliminar código duplicado\n");
  const result = f.run("--fail-on-high-risk", "--base", base);
  assert.equal(result.status, 2, result.stderr);
  assert.match(result.stderr, /src\/large.js/);
});

test("fails closed on invalid baseline and empty scan", (t) => {
  const f = fixture(t);
  f.write("small.js", alloc(4));
  f.commit();
  assert.equal(f.run("--fail-on-high-risk", "--base", "a".repeat(40)).status, 1);
  assert.equal(f.run("--fail-on-high-risk", "--targets", "missing").status, 1);
});
