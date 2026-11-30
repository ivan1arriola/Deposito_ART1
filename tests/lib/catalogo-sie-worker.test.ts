import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import { catalogoSieDocxBytes } from "../fixtures/catalogoSieDocx";
import { afterAll, beforeAll, describe, expect, it, vi } from "vitest";
import { createSieWorkerProcessor } from "../../scripts/createSieWorkerProcessor";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";
import {
  runSieDocumentWorker,
  SieWorkerCapacityError,
  SieWorkerTimeoutError,
} from "../../scripts/runSieDocumentWorker";

const directory = mkdtempSync(join(tmpdir(), "sie-worker-"));
const bundle = join(directory, "worker.cjs");

beforeAll(() => {
  execFileSync(process.execPath, ["scripts/build-sie-worker.mjs", bundle], { stdio: "inherit" });
}, 30_000);

afterAll(() => {
  rmSync(directory, { recursive: true, force: true });
});

describe("Procesamiento documental aislado (piloto)", () => {
  it("valida un PDF real en un worker empaquetado", async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = await pdf.save();
    const result = await runSieDocumentWorker(bundle, { mode: "probe", extension: "pdf", bytes });
    expect(result).toEqual({
      ok: true,
      preview: null,
    });
  });

  it("rechaza archivos inválidos sin interrumpir el proceso principal", async () => {
    const bytes = Buffer.from("%PDF-1.7");
    const result = await runSieDocumentWorker(bundle, { mode: "probe", extension: "pdf", bytes });
    expect(result).toMatchObject({ ok: false });
  });

  it("procesa un XLSX válido", async () => {
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([["Dato"]]), "Catálogo");
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const result = await runSieDocumentWorker(bundle, { mode: "probe", extension: "xlsx", bytes });
    expect(result).toEqual({ ok: true, preview: null });
  });

  it("termina un worker que supera el tiempo permitido", async () => {
    const stuck = join(directory, "stuck.cjs");
    writeFileSync(stuck, "setInterval(() => {}, 1000);");
    const request = { mode: "probe", extension: "pdf", bytes: Buffer.alloc(0) } as const;
    const pending = runSieDocumentWorker(stuck, request, 100);
    await expect(pending).rejects.toBeInstanceOf(SieWorkerTimeoutError);
  });

  it("rechaza trabajo excedente y libera capacidad tras el timeout", async () => {
    const stuck = join(directory, "capacity-stuck.cjs");
    writeFileSync(stuck, "setInterval(() => {}, 1000);");
    const request = { mode: "probe", extension: "pdf", bytes: Buffer.alloc(0) } as const;
    const first = runSieDocumentWorker(stuck, request, 500);
    const second = runSieDocumentWorker(stuck, request, 500);
    const settled = Promise.allSettled([first, second]);

    const rejected = runSieDocumentWorker(stuck, request);
    await expect(rejected).rejects.toBeInstanceOf(SieWorkerCapacityError);
    expect(await settled).toMatchObject([{ status: "rejected" }, { status: "rejected" }]);

    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = await pdf.save();
    await expect(runSieDocumentWorker(bundle, { ...request, bytes })).resolves.toEqual({
      ok: true,
      preview: null,
    });
  });

  it("libera capacidad cuando el worker termina con error", async () => {
    const broken = join(directory, "broken.cjs");
    writeFileSync(broken, 'throw new Error("worker failure");');
    const request = { mode: "probe", extension: "pdf", bytes: Buffer.alloc(0) } as const;
    const results = await Promise.allSettled([
      runSieDocumentWorker(broken, request),
      runSieDocumentWorker(broken, request),
    ]);
    expect(results).toMatchObject([{ status: "rejected" }, { status: "rejected" }]);
    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = await pdf.save();
    await expect(runSieDocumentWorker(bundle, { ...request, bytes })).resolves.toEqual({
      ok: true,
      preview: null,
    });
  });
});

describe("Adaptador de procesamiento documental SIE", () => {
  const metadata: CatalogoSieMetadata = {
    revision: 1,
    nombreArchivo: "catalogo.pdf",
    extension: "pdf",
    mimeType: "application/pdf",
    tamanoBytes: 0,
    sha256: "hash",
    subidoAt: "2026-11-29T00:00:00Z",
    subidoPor: null,
  };

  it("valida y obtiene la vista de un PDF mediante el worker real", async () => {
    const pdf = await PDFDocument.create();
    pdf.addPage();
    const bytes = Buffer.from(await pdf.save());
    const processor = createSieWorkerProcessor(bundle);
    await expect(processor.probe("pdf", bytes)).resolves.toBeUndefined();
    await expect(processor.preview({ extension: "pdf", bytes, metadata })).resolves.toEqual({
      kind: "pdf",
      metadata,
    });
  });

  it("clasifica un documento rechazado por el worker real", async () => {
    const processor = createSieWorkerProcessor(bundle);
    await expect(processor.probe("pdf", Buffer.from("%PDF-1.7"))).rejects.toMatchObject({
      kind: "invalid",
    });
  });

  it.each([
    [new SieWorkerCapacityError(), "capacity"],
    [new SieWorkerTimeoutError(), "timeout"],
    [new Error("ruta privada"), "internal"],
  ] as const)("traduce un fallo del worker a %s", async (failure, kind) => {
    const run = vi.fn<typeof runSieDocumentWorker>().mockRejectedValue(failure);
    const processor = createSieWorkerProcessor(bundle, run);
    await expect(processor.probe("pdf", Buffer.alloc(0))).rejects.toMatchObject({ kind });
  });

  it("rechaza una respuesta incompatible con el modo de solicitud", async () => {
    const run = vi.fn<typeof runSieDocumentWorker>();
    run.mockResolvedValueOnce({ ok: true, preview: { kind: "pdf", metadata } });
    run.mockResolvedValueOnce({ ok: true, preview: null });
    const processor = createSieWorkerProcessor(bundle, run);

    await expect(processor.probe("pdf", Buffer.alloc(0))).rejects.toMatchObject({
      kind: "internal",
    });
    await expect(
      processor.preview({ extension: "pdf", bytes: Buffer.alloc(0), metadata })
    ).rejects.toMatchObject({ kind: "internal" });
  });

  it("rechaza una vista de un formato distinto al solicitado", async () => {
    const run = vi.fn<typeof runSieDocumentWorker>().mockResolvedValue({
      ok: true,
      preview: { kind: "pdf", metadata },
    });
    const processor = createSieWorkerProcessor(bundle, run);
    await expect(
      processor.preview({
        extension: "docx",
        bytes: Buffer.alloc(0),
        metadata: { ...metadata, extension: "docx" },
      })
    ).rejects.toMatchObject({ kind: "internal" });
  });

  it("clasifica como interno el rechazo de una vista de un documento ya publicado", async () => {
    const run = vi.fn<typeof runSieDocumentWorker>().mockResolvedValue({
      ok: false,
      error: "detalle privado",
    });
    const processor = createSieWorkerProcessor(bundle, run);
    await expect(
      processor.preview({ extension: "pdf", bytes: Buffer.alloc(0), metadata })
    ).rejects.toMatchObject({ kind: "internal" });
  });

  it("rechaza mensajes inválidos del transporte real", async () => {
    const malformed = join(directory, "malformed.cjs");
    writeFileSync(malformed, 'require("node:worker_threads").parentPort.postMessage(null);');
    const processor = createSieWorkerProcessor(malformed);
    await expect(processor.probe("pdf", Buffer.alloc(0))).rejects.toMatchObject({
      kind: "internal",
    });
  });

  it("genera la vista Excel mediante el worker real", async () => {
    const book = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([["Dato"]]), "Catálogo");
    const bytes: Buffer = XLSX.write(book, { type: "buffer", bookType: "xlsx" });
    const processor = createSieWorkerProcessor(bundle);
    const vista = await processor.preview({
      extension: "xlsx",
      bytes,
      metadata: { ...metadata, extension: "xlsx", tamanoBytes: bytes.length },
    });
    expect(vista).toMatchObject({
      kind: "excel",
      sheets: [{ name: "Catálogo", rows: [["Dato"]] }],
    });
  });

  it.each(["xls", "xlsx"] as const)(
    "conserva todas las filas y hojas visibles de %s en el worker",
    async (extension) => {
      const book = XLSX.utils.book_new();
      const rows = Array.from({ length: 125 }, (_, index) => [String(index + 1)]);
      XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet(rows), "Referencias");
      XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([["Oculta"]]), "Interna");
      XLSX.utils.book_append_sheet(book, XLSX.utils.aoa_to_sheet([["Final"]]), "Anexo");
      XLSX.utils.book_set_sheet_visibility(book, "Interna", 1);
      const bytes: Buffer = XLSX.write(book, {
        type: "buffer",
        bookType: extension === "xls" ? "biff8" : "xlsx",
      });
      const processor = createSieWorkerProcessor(bundle);
      await expect(processor.probe(extension, bytes)).resolves.toBeUndefined();
      const vista = await processor.preview({
        extension,
        bytes,
        metadata: { ...metadata, extension, tamanoBytes: bytes.length },
      });
      expect(vista).toMatchObject({
        kind: "excel",
        printTruncated: false,
        sheets: [
          { name: "Referencias", rows, totalRowsOriginal: 125 },
          { name: "Anexo", rows: [["Final"]] },
        ],
      });
    }
  );

  it("conserva párrafos y tablas de Word mediante el worker real", async () => {
    const processor = createSieWorkerProcessor(bundle);
    const bytes = catalogoSieDocxBytes;
    await expect(processor.probe("docx", bytes)).resolves.toBeUndefined();
    const vista = await processor.preview({
      extension: "docx",
      bytes,
      metadata: { ...metadata, extension: "docx", tamanoBytes: bytes.length },
    });
    expect(vista).toMatchObject({
      kind: "word",
      printTruncated: false,
      html: expect.stringMatching(/Catálogo de prueba[\s\S]*<table>[\s\S]*Referencia 001/),
    });
  });
});
