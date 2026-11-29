import { execFileSync } from "node:child_process";
import { mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { PDFDocument } from "pdf-lib";
import * as XLSX from "xlsx";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { runSieDocumentWorker, SieWorkerCapacityError } from "../../scripts/runSieDocumentWorker";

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
    await expect(runSieDocumentWorker(stuck, request, 100)).rejects.toThrow("Tiempo máximo");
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
