import type { CatalogoSieExcelSheet, CatalogoSieMetadata } from "@/types/catalogo-sie";

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function printDocument(
  content: string,
  metadata: CatalogoSieMetadata,
  orientation: "portrait" | "landscape"
): string {
  const title = escapeHtml(metadata.nombreArchivo);
  return `<!doctype html>
<html lang="es">
  <head>
    <meta charset="utf-8">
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

function excelColumnLabel(index: number): string {
  let value = index + 1;
  let label = "";
  while (value > 0) {
    value -= 1;
    label = String.fromCharCode(65 + (value % 26)) + label;
    value = Math.floor(value / 26);
  }
  return label;
}

function excelSheetMarkup(sheet: CatalogoSieExcelSheet): string {
  const columnCount = Math.max(0, ...sheet.rows.map((row) => row.length));
  const headers = Array.from({ length: columnCount }, (_, index) => {
    return `<th scope="col">${excelColumnLabel(index)}</th>`;
  }).join("");
  const rows = sheet.rows
    .map((row, rowIndex) => {
      const cells = Array.from({ length: columnCount }, (_, colIndex) => {
        return `<td>${escapeHtml(row[colIndex] ?? "")}</td>`;
      }).join("");
      return `<tr><th scope="row">${rowIndex + 1}</th>${cells}</tr>`;
    })
    .join("");

  return `<section class="sheet">
    <h2>${escapeHtml(sheet.name)}</h2>
    <table>
      <thead><tr><th scope="col">Fila</th>${headers}</tr></thead>
      <tbody>${rows}</tbody>
    </table>
  </section>`;
}

export function createExcelPrintDocument(
  sheets: CatalogoSieExcelSheet[],
  metadata: CatalogoSieMetadata
): string {
  return printDocument(sheets.map(excelSheetMarkup).join(""), metadata, "landscape");
}

export function createWordPrintDocument(html: string, metadata: CatalogoSieMetadata): string {
  return printDocument(html, metadata, "portrait");
}
