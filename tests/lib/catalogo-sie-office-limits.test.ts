import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { validateOfficeArchive } from "@/lib/server/catalogo-sie/validateOfficeArchive";

function workbookBytes(): Buffer {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["dato"]]), "Catálogo");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx", compression: true });
}

describe("Límites de descompresión Office", () => {
  it("admite un XLSX válido", async () => {
    await expect(validateOfficeArchive(workbookBytes(), "xlsx")).resolves.toBeUndefined();
  });

  it("rechaza archivos inválidos o de otro formato", async () => {
    await expect(validateOfficeArchive(Buffer.from("archivo inválido"), "xlsx")).rejects.toThrow();
    await expect(validateOfficeArchive(workbookBytes(), "docx")).rejects.toThrow(
      "estructura Office"
    );
  });

  it("rechaza demasiadas entradas", async () => {
    await expect(
      validateOfficeArchive(workbookBytes(), "xlsx", {
        maxEntries: 1,
        maxEntryBytes: 1024 * 1024,
        maxTotalBytes: 1024 * 1024,
      })
    ).rejects.toThrow("entradas ZIP");
  });

  it("rechaza entradas descomprimidas demasiado grandes", async () => {
    await expect(
      validateOfficeArchive(workbookBytes(), "xlsx", {
        maxEntries: 1024,
        maxEntryBytes: 16,
        maxTotalBytes: 1024 * 1024,
      })
    ).rejects.toThrow("entrada ZIP");
  });

  it("limita el total acumulado de bytes descomprimidos", async () => {
    await expect(
      validateOfficeArchive(workbookBytes(), "xlsx", {
        maxEntries: 1024,
        maxEntryBytes: 1024 * 1024,
        maxTotalBytes: 16,
      })
    ).rejects.toThrow("límite de descompresión");
  });
});
