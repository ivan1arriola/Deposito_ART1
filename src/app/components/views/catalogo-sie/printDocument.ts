import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import { escapeHtml } from "./escapeHtml";

export function printDocument(
  content: string,
  metadata: CatalogoSieMetadata,
  orientation: "portrait" | "landscape"
): string {
  const title = escapeHtml(metadata.nombreArchivo);
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>${title}</title>
    <style>
      @page { size: A4 ${orientation}; margin: 12mm; }
      body { color: #252c21; font: 10pt/1.4 Arial, sans-serif; }
      h1 { font-size: 16pt; margin: 0 0 4mm; }
      .metadata { border-bottom: 1px solid #99a488; margin-bottom: 6mm; padding-bottom: 3mm; }
      .sheet + .sheet { break-before: page; page-break-before: always; }
      table { border-collapse: collapse; width: 100%; }
      thead { display: table-header-group; }
      tr { break-inside: avoid; page-break-inside: avoid; }
      th, td { border: 1px solid #99a488; padding: 3px; text-align: left; vertical-align: top; }
      th { background: #e8ece2; font-weight: 600; }
      td { white-space: pre-wrap; overflow-wrap: anywhere; }
    </style>
  </head>
  <body>
    <main>
      <h1>CATÁLOGO DEL SIE</h1>
      <p class="metadata">${title} · Cargado: ${escapeHtml(metadata.subidoAt)}</p>
      ${content}
    </main>
  </body>
</html>`;
}
