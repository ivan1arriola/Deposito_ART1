import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import ts from "typescript";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const paths = git("ls-files", "-z")
  .split("\0")
  .filter((path) => /^src\/app\/api\/.*\/route\.ts$/.test(path));
const handlers = [];

function classify(calls) {
  const permissions = calls.filter((name) => /(?:^|\.)authorizeRequest$/.test(name));
  const sessions = calls.filter((name) =>
    /(?:^|\.)(getUserFromRequest|getServerSession)$/.test(name)
  );
  const candidates = calls.filter((name) => /auth|permission|role|session/i.test(name));
  return { permissions, sessions, candidates };
}

assert.deepEqual(classify(["getUserFromRequest"]).sessions, ["getUserFromRequest"]);
assert.deepEqual(classify(["authorizeRequest"]).permissions, ["authorizeRequest"]);
assert.deepEqual(classify(["invalidateAuthUserCache"]).sessions, []);
assert.deepEqual(classify(["sendMail"]).candidates, []);
for (const path of paths) {
  const source = ts.createSourceFile(
    path,
    git("show", "HEAD:" + path),
    ts.ScriptTarget.Latest,
    true
  );
  for (const node of source.statements) {
    if (!ts.isFunctionDeclaration(node) || !node.name || !node.body) continue;
    const method = node.name.text;
    if (!["GET", "POST", "PUT", "PATCH", "DELETE"].includes(method)) continue;
    if (!node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword))
      continue;
    const calls = new Set();
    function visit(child) {
      if (ts.isCallExpression(child)) calls.add(child.expression.getText(source));
      ts.forEachChild(child, visit);
    }
    visit(node.body);
    const { permissions, sessions, candidates } = classify([...calls]);
    handlers.push({
      path,
      method,
      authorizationCandidates: [...new Set([...permissions, ...sessions, ...candidates])],
      permissionChecks: permissions,
      sessionChecks: sessions,
    });
  }
}
writeFileSync("reports/api-authorization-inventory.json", JSON.stringify(handlers, null, 2) + "\n");
console.log("Handlers analizados: " + handlers.length);
const withoutCandidates = handlers.filter((handler) => !handler.authorizationCandidates.length);
console.log("Sin candidatos directos: " + withoutCandidates.length);
for (const handler of withoutCandidates) console.log(handler.method + " " + handler.path);
console.log(
  "Con comprobación de permiso o sesión reconocida: " +
    handlers.filter((handler) => handler.permissionChecks.length || handler.sessionChecks.length)
      .length
);
