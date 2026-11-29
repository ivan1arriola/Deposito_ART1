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

  it("conserva hojas vacías y recorta filas y columnas al límite de impresión", () => {
    const book = XLSX.utils.book_new();
    const wide = XLSX.utils.aoa_to_sheet([["Inicio"]]);
    wide["!ref"] = "A1:AE601";
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([]), "Vacía");
    XLSX.utils.book_append_sheet(book, wide, "Amplia");
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const result = parseExcelWorkbook(bytes);
    expect(result.sheets[0].rows).toEqual([]);
    expect(result.sheets[1].rows).toEqual([["Inicio"]]);
    expect(result.sheets[1].totalRowsOriginal).toBe(601);
    expect(result.sheets[1].totalColsOriginal).toBe(31);
    expect(result.printLimitReason).toContain("600 filas");
    expect(result.printLimitReason).toContain("30 columnas");
  });

  it("limita el número de hojas visibles", () => {
    const book = XLSX.utils.book_new();
    for (let index = 1; index <= 21; index++) {
      XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([[index]]), `Hoja ${index}`);
    }
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const result = parseExcelWorkbook(bytes);
    expect(result.sheets).toHaveLength(20);
    expect(result.printTruncated).toBe(true);
    expect(result.printLimitReason).toContain("20 hojas visibles");
  });

  it("conserva enlaces seguros, saltos y atributos de tabla autorizados", () => {
    const html = '<div><br><hr><a href="https://example.com">Enlace</a></div>';
    const table = '<table><tr><th rowspan="2" onclick="alert(1)">Dato</th></tr></table>';
    expect(sanitizeCatalogoHtml(html + table)).toBe(
      '<br /><hr /><a href="https://example.com" target="_blank" rel="noopener noreferrer">Enlace</a>' +
        '<table><tr><th rowspan="2">Dato</th></tr></table>'
    );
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
