import { build } from "esbuild";
import { resolve } from "node:path";

await build({
  entryPoints: ["scripts/sie-document-worker.ts"],
  outfile: resolve(process.argv[2] ?? "build/sie-document-worker.cjs"),
  bundle: true,
  platform: "node",
  format: "cjs",
  target: "node22",
  logLevel: "warning",
});
