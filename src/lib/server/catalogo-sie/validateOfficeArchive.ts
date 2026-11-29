import { fromBuffer, type Entry, type ZipFile } from "yauzl";
import type { Readable } from "node:stream";

const defaultLimits = {
  maxEntries: 1024,
  maxEntryBytes: 16 * 1024 * 1024,
  maxTotalBytes: 32 * 1024 * 1024,
};

function openArchive(bytes: Buffer): Promise<ZipFile> {
  return new Promise((resolve, reject) => {
    fromBuffer(
      bytes,
      {
        lazyEntries: true,
        validateEntrySizes: true,
        strictFileNames: true,
        autoClose: true,
      },
      (error, zip) => {
        if (error) reject(error);
        else resolve(zip);
      }
    );
  });
}

function openEntry(zip: ZipFile, entry: Entry): Promise<Readable> {
  return new Promise((resolve, reject) => {
    zip.openReadStream(entry, (error, stream) => {
      if (error) reject(error);
      else resolve(stream);
    });
  });
}

async function verifyEntry(zip: ZipFile, entry: Entry, maxBytes: number): Promise<void> {
  if ((entry.generalPurposeBitFlag & 1) !== 0) {
    throw new Error("No se admiten documentos Office cifrados.");
  }
  if (entry.fileName.endsWith("/") && entry.uncompressedSize === 0) return;
  const stream = await openEntry(zip, entry);
  let actual = 0;
  try {
    for await (const chunk of stream) {
      if (!Buffer.isBuffer(chunk)) throw new Error("Entrada ZIP inválida.");
      actual += chunk.length;
      if (actual > maxBytes || actual > entry.uncompressedSize) {
        throw new Error("El contenido descomprimido supera el límite permitido.");
      }
    }
  } finally {
    stream.destroy();
  }
  if (actual !== entry.uncompressedSize) throw new Error("Tamaño ZIP incoherente.");
}

export async function validateOfficeArchive(
  bytes: Buffer,
  extension: "xlsx" | "docx",
  limits = defaultLimits
): Promise<void> {
  const zip = await openArchive(bytes);
  return new Promise((resolve, reject) => {
    const names = new Set<string>();
    let total = 0;
    let finished = false;

    function fail(error: unknown) {
      if (finished) return;
      finished = true;
      zip.close();
      reject(error);
    }

    async function inspect(entry: Entry) {
      const name = entry.fileName;
      const size = entry.uncompressedSize;
      if (names.has(name)) throw new Error("El documento contiene entradas ZIP duplicadas.");
      names.add(name);
      if (names.size > limits.maxEntries) throw new Error("Demasiadas entradas ZIP.");
      if (!Number.isSafeInteger(size) || size < 0 || size > limits.maxEntryBytes) {
        throw new Error("Una entrada ZIP supera el límite permitido.");
      }
      total += size;
      if (total > limits.maxTotalBytes) {
        throw new Error("El documento supera el límite de descompresión.");
      }
      await verifyEntry(zip, entry, limits.maxEntryBytes);
    }

    zip.on("error", fail);
    zip.on("entry", (entry: Entry) => {
      void inspect(entry).then(() => {
        if (!finished) zip.readEntry();
      }, fail);
    });
    zip.on("end", () => {
      const main = extension === "xlsx" ? "xl/workbook.xml" : "word/document.xml";
      if (!names.has("[Content_Types].xml") || !names.has(main)) {
        fail(new Error("El documento no contiene la estructura Office esperada."));
        return;
      }
      if (!finished) {
        finished = true;
        resolve();
      }
    });

    if (zip.entryCount > limits.maxEntries) {
      fail(new Error("Demasiadas entradas ZIP."));
    } else {
      zip.readEntry();
    }
  });
}
