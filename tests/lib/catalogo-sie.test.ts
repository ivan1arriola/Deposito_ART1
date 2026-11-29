import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
import {
  parseExcelWorkbook,
  probeCatalogoSieParsable,
} from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { validateCatalogoSieFile } from "@/lib/server/catalogo-sie/catalogo-sie-validation";
import { parseOptionalRevision } from "@/lib/server/catalogo-sie/parseOptionalRevision";

describe("Catálogo del SIE", () => {
  it.each(["biff8", "xlsx"] as const)("conserva orden y formato de celdas %s", (bookType) => {
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([["Código", "Cantidad"], [42, 5], [], ["Ejemplo", 3]]);
    sheet.A2.z = "00000000";
    XLSX.utils.book_append_sheet(book, sheet, "Referencias");
    const input: Buffer = XLSX.write(book, { type: "buffer", bookType });
    const extension = bookType === "biff8" ? "xls" : "xlsx";
    const validated = validateCatalogoSieFile({ fileName: `GRP.A.Nº1.${extension}`, bytes: input });
    expect(validated.ok).toBe(true);
    const result = parseExcelWorkbook(input);
    expect(result.printTruncated).toBe(false);
    expect(result.sheets).toMatchObject([
      {
        name: "Referencias",
        rows: [
          ["Código", "Cantidad"],
          ["00000042", "5"],
          ["", ""],
          ["Ejemplo", "3"],
        ],
      },
    ]);
  });

  it("verifica el PDF real y rechaza archivos renombrados o dañados", async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = Buffer.from(await pdf.save());
    expect(validateCatalogoSieFile({ fileName: "catálogo.PDF", bytes }).ok).toBe(true);
    for (const fileName of ["../catálogo.pdf", "carpeta\\catálogo.pdf"]) {
      expect(validateCatalogoSieFile({ fileName, bytes }).ok).toBe(false);
    }
    await expect(probeCatalogoSieParsable("pdf", bytes)).resolves.toBeUndefined();
    const invalid = Buffer.from("archivo de texto");
    expect(validateCatalogoSieFile({ fileName: "catálogo.pdf", bytes: invalid }).ok).toBe(false);
    expect(validateCatalogoSieFile({ fileName: "catálogo.xls", bytes: invalid }).ok).toBe(false);
    expect(validateCatalogoSieFile({ fileName: "catálogo.xlsx", bytes: invalid }).ok).toBe(false);
    await expect(probeCatalogoSieParsable("pdf", Buffer.from("%PDF-1.7"))).rejects.toThrow();
  });

  it("rechaza extensiones no admitidas y archivos vacíos", () => {
    const bytes = Buffer.from("archivo");
    expect(validateCatalogoSieFile({ fileName: "catálogo.doc", bytes }).ok).toBe(false);
    expect(validateCatalogoSieFile({ fileName: "catálogo.pdf", bytes: Buffer.alloc(0) }).ok).toBe(
      false
    );
  });

  it("valida la revisión compartida de descarga y vista", () => {
    const url = "https://example.test/api/catalogo-sie";
    expect(parseOptionalRevision(url)).toBeNull();
    expect(parseOptionalRevision(url + "?revision=2")).toBe(2);
    for (const revision of ["0", "-1", "1.5", "abc"]) {
      expect(parseOptionalRevision(url + "?revision=" + revision)).toBe("invalid");
    }
  });
});
