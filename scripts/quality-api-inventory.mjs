import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import ts from "typescript";

const git = (...args) => execFileSync("git", args, { encoding: "utf8" });
const paths = git("ls-files", "-z")
  .split("\0")
  .filter((path) => /^src\/app\/api\/.*\/route\.ts$/.test(path));
const handlers = [];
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
    handlers.push({
      path,
      method,
      authorizationCandidates: [...calls].filter((name) =>
        /auth|permission|role|session/i.test(name)
      ),
    });
  }
}
writeFileSync("reports/api-authorization-inventory.json", JSON.stringify(handlers, null, 2) + "\n");
console.log("Handlers analizados: " + handlers.length);
console.log(
  "Sin candidatos directos: " +
    handlers.filter((handler) => !handler.authorizationCandidates.length).length
);
