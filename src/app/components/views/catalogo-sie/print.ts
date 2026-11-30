import type { CatalogoSieExcelSheet, CatalogoSieMetadata } from "@/types/catalogo-sie";
import { escapeHtml } from "./escapeHtml";
import { printDocument } from "./printDocument";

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
