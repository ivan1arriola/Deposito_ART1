import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
import { parseExcelWorkbook } from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { validateCatalogoSieFile } from "@/lib/server/catalogo-sie/catalogo-sie-validation";

function createWorkbook(bookType: "biff8" | "xlsx"): Buffer {
  const book = XLSX.utils.book_new();
  const sheet = XLSX.utils.aoa_to_sheet([
    ["Código", "Cantidad"],
    [42, 5],
    [],
    ["Ejemplo", 3],
  ]);
  sheet.A2.z = "00000000";
  XLSX.utils.book_append_sheet(book, sheet, "Referencias");
  return XLSX.write(book, { type: "buffer", bookType });
}

describe("Catálogo del SIE", () => {
  it("reconoce extensiones admitidas y rechaza nombres que no son archivos", () => {
    const bytes = createWorkbook("biff8");
    expect(validateCatalogoSieFile({ fileName: "GRP.A.Nº1.XLS", bytes })).toMatchObject({
      ok: true,
      data: { extension: "xls" },
    });
    expect(
      validateCatalogoSieFile({
        fileName: "../catálogo.xlsx",
        bytes: createWorkbook("xlsx"),
      })
    ).toMatchObject({ ok: false });
    expect(validateCatalogoSieFile({ fileName: "catálogo.doc", bytes })).toMatchObject({
      ok: false,
    });
  });

  it.each(["biff8", "xlsx"] as const)("conserva orden y formato de las celdas %s", (bookType) => {
    const bytes = createWorkbook(bookType);
    const extension = bookType === "biff8" ? "xls" : "xlsx";
    expect(validateCatalogoSieFile({ fileName: `catálogo.${extension}`, bytes })).toMatchObject({
      ok: true,
      data: { extension },
    });
    expect(parseExcelWorkbook(bytes)).toMatchObject({
      printTruncated: false,
      printLimitReason: null,
      sheets: [
        {
          name: "Referencias",
          truncated: false,
          rows: [
            ["Código", "Cantidad"],
            ["00000042", "5"],
            ["", ""],
            ["Ejemplo", "3"],
          ],
        },
      ],
    });
  });

  it("verifica el PDF real y rechaza archivos renombrados", async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = Buffer.from(await pdf.save());
    expect(validateCatalogoSieFile({ fileName: "catálogo.pdf", bytes })).toMatchObject({
      ok: true,
      data: { extension: "pdf" },
    });
    const invalid = Buffer.from("archivo de texto");
    for (const extension of ["pdf", "xls", "xlsx"]) {
      expect(
        validateCatalogoSieFile({ fileName: `catálogo.${extension}`, bytes: invalid })
      ).toMatchObject({ ok: false });
    }
  });
});
