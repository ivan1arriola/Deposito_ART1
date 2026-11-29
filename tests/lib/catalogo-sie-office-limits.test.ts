import * as XLSX from "xlsx";
import { describe, expect, it } from "vitest";
import { renderCatalogoSieVista } from "@/lib/server/catalogo-sie/catalogo-sie-parser";
import { validateOfficeArchive } from "@/lib/server/catalogo-sie/validateOfficeArchive";

function workbookBytes(): Buffer {
  const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, XLSX.utils.aoa_to_sheet([["dato"]]), "Catálogo");
  return XLSX.write(workbook, { type: "buffer", bookType: "xlsx", compression: true });
}

function emptyZip(entries: { name: string; flags?: number }[]): Buffer {
  const locals: Buffer[] = [];
  const central: Buffer[] = [];
  let offset = 0;
  for (const entry of entries) {
    const name = Buffer.from(entry.name);
    // Una entrada ZipCrypto almacenada incluye una cabecera de cifrado de 12 bytes.
    const payload = Buffer.alloc((entry.flags ?? 0) & 1 ? 12 : 0);
    const local = Buffer.alloc(30);
    local.writeUInt32LE(0x04034b50);
    local.writeUInt16LE(20, 4);
    local.writeUInt16LE(entry.flags ?? 0, 6);
    local.writeUInt32LE(payload.length, 18);
    local.writeUInt16LE(name.length, 26);
    locals.push(local, name, payload);

    const record = Buffer.alloc(46);
    record.writeUInt32LE(0x02014b50);
    record.writeUInt16LE(20, 4);
    record.writeUInt16LE(20, 6);
    record.writeUInt16LE(entry.flags ?? 0, 8);
    record.writeUInt32LE(payload.length, 20);
    record.writeUInt16LE(name.length, 28);
    record.writeUInt32LE(offset, 42);
    central.push(record, name);
    offset += local.length + name.length + payload.length;
  }

  const directory = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50);
  end.writeUInt16LE(entries.length, 8);
  end.writeUInt16LE(entries.length, 10);
  end.writeUInt32LE(directory.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...locals, directory, end]);
}

const requiredEntries = [{ name: "[Content_Types].xml" }, { name: "xl/workbook.xml" }];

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

  it("acepta entradas de directorio vacías al verificar la estructura ZIP", async () => {
    const bytes = emptyZip([{ name: "xl/" }, ...requiredEntries]);
    await expect(validateOfficeArchive(bytes, "xlsx")).resolves.toBeUndefined();
  });

  it("rechaza entradas ZIP duplicadas", async () => {
    const bytes = emptyZip([...requiredEntries, { name: "xl/workbook.xml" }]);
    await expect(validateOfficeArchive(bytes, "xlsx")).rejects.toThrow("entradas ZIP duplicadas");
  });

  it("rechaza entradas cifradas antes de procesar su contenido", async () => {
    const bytes = emptyZip([...requiredEntries, { name: "encrypted.xml", flags: 1 }]);
    await expect(validateOfficeArchive(bytes, "xlsx")).rejects.toThrow("cifrados");
  });

  it("verifica el contenedor antes de generar una vista previa de Excel", async () => {
    const bytes = workbookBytes();
    const metadata = {
      revision: 1,
      nombreArchivo: "catalogo.xlsx",
      extension: "xlsx" as const,
      mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      tamanoBytes: bytes.length,
      sha256: "hash",
      subidoAt: "2026-11-29T00:00:00Z",
      subidoPor: null,
    };
    await expect(
      renderCatalogoSieVista({ extension: "xlsx", bytes, metadata })
    ).resolves.toMatchObject({
      kind: "excel",
      sheets: [{ name: "Catálogo", rows: [["dato"]] }],
    });
    await expect(
      renderCatalogoSieVista({ extension: "xlsx", bytes: Buffer.from("invalid"), metadata })
    ).rejects.toThrow();
  });
});
