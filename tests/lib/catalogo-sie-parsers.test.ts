import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/parseExcelWorkbook";
import { sanitizeCatalogoHtml } from "@/lib/server/catalogo-sie/sanitizeCatalogoHtml";

describe("Procesadores del catálogo SIE", () => {
  it("conserva el orden de las hojas visibles y excluye las ocultas", () => {
    const book = XLSX.utils.book_new();
    for (const name of ["Primera", "Oculta", "Última"]) {
      XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([[name]]), name);
    }
    XLSX.utils.book_set_sheet_visibility(book, "Oculta", 1);
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const result = parseExcelWorkbook(bytes);
    expect(result.sheets.map((sheet) => sheet.name)).toEqual(["Primera", "Última"]);
    expect(result.printTruncated).toBe(false);
  });

  it("no supera el presupuesto global de celdas entre hojas", () => {
    const book = XLSX.utils.book_new();
    const rows = Array.from({ length: 600 }, () => Array(29).fill("Dato"));
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows), "Primera");
    const extra = Array.from({ length: 21 }, () => Array(29).fill("Dato"));
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(extra), "Segunda");
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const result = parseExcelWorkbook(bytes);
    expect(result.sheets[1].rows).toHaveLength(20);
    expect(result.sheets[1].truncated).toBe(true);
    expect(result.printTruncated).toBe(true);
  });

  it("conserva estructura documental y elimina contenido activo", () => {
    const html = '<h2 onclick="alert(1)">Título</h2><script>alert(1)</script>';
    const table = '<table><tr><td colspan="2">Dato</td></tr></table>';
    const link = '<a href="javascript:alert(1)">Enlace</a>';
    expect(sanitizeCatalogoHtml(html + table + link)).toBe(
      '<h2>Título</h2><table><tr><td colspan="2">Dato</td></tr></table><a>Enlace</a>'
    );
  });
});
