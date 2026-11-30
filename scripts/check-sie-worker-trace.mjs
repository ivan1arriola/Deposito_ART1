import { existsSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

const worker = resolve("build/sie-document-worker.cjs");
const routes = [
  ".next/server/app/api/catalogo-sie/route.js.nft.json",
  ".next/server/app/api/catalogo-sie/vista/route.js.nft.json",
];

if (!existsSync(worker)) {
  throw new Error("No se generó el bundle del procesador SIE.");
}

for (const route of routes) {
  const manifest = JSON.parse(readFileSync(route, "utf8"));
  if (
    !Array.isArray(manifest.files) ||
    !manifest.files.some((file) => resolve(dirname(route), file) === worker)
  ) {
    throw new Error("El procesador SIE no está incluido en la traza: " + route);
  }
}

console.log("Procesador SIE incluido en las dos trazas de despliegue.");
