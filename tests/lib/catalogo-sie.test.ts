import { describe, expect, it } from "vitest";
import * as XLSX from "xlsx";
import { PDFDocument } from "pdf-lib";
import { readCatalogoPreview, validateCatalogoFilename } from "@/lib/server/catalogo-sie-format";

describe("Catálogo del SIE", () => {
  it("reconoce extensiones admitidas y rechaza nombres que no son archivos", () => {
    expect(validateCatalogoFilename("GRP.A.Nº1.XLS")).toBe("xls");
    expect(validateCatalogoFilename("../catálogo.xlsx")).toBeNull();
    expect(validateCatalogoFilename("catálogo.doc")).toBeNull();
  });

  it.each(["biff8", "xlsx"] as const)("conserva orden y formato de las celdas %s", async (bookType) => {
    const book = XLSX.utils.book_new();
    const sheet = XLSX.utils.aoa_to_sheet([["Código", "Cantidad"], [42, 5], [], ["Ejemplo", 3]]);
    sheet.A2.z = "00000000";
    XLSX.utils.book_append_sheet(book, sheet, "Referencias");
    const input: Buffer = XLSX.write(book, { type: "buffer", bookType });
    const result = await readCatalogoPreview(input, bookType === "biff8" ? "xls" : "xlsx");
    expect(result).toMatchObject({
      kind: "excel",
      complete: true,
      sheets: [
        {
          name: "Referencias",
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
    await expect(readCatalogoPreview(Buffer.from(await pdf.save()), "pdf")).resolves.toEqual({
      kind: "pdf",
    });
    await expect(readCatalogoPreview(Buffer.from("archivo de texto"), "pdf")).rejects.toThrow();
    await expect(readCatalogoPreview(Buffer.from("archivo de texto"), "xls")).rejects.toThrow();
  });
});
