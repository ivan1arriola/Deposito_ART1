import { describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { CatalogoSieProcessingError } from "@/lib/server/catalogo-sie/CatalogoSieProcessingError";
import { createPublishCatalogoSie } from "@/lib/server/catalogo-sie/createPublishCatalogoSie";
import type { CatalogoSieRepository } from "@/lib/server/catalogo-sie/CatalogoSieRepository";

function setup() {
  const repository = {
    getMetadata: vi.fn<CatalogoSieRepository["getMetadata"]>(),
    getBinary: vi.fn<CatalogoSieRepository["getBinary"]>(),
    publish: vi.fn<CatalogoSieRepository["publish"]>(),
  };
  const probe = vi.fn(async () => {});
  const publish = createPublishCatalogoSie(repository, probe);
  return { repository, probe, publish };
}

async function validInput() {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  return {
    fileName: "catalogo.pdf",
    bytes: Buffer.from(await pdf.save()),
    actorUserId: "admin",
    expectedRevision: 2,
  };
}

describe("Publicación del catálogo SIE", () => {
  it("no persiste archivos inválidos", async () => {
    const { repository, probe, publish } = setup();
    const input = { ...(await validInput()), bytes: Buffer.from("invalid") };
    expect(await publish(input)).toMatchObject({ ok: false, status: 400 });
    expect(probe).not.toHaveBeenCalled();
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it("no persiste documentos que no se pueden interpretar", async () => {
    const { repository, probe, publish } = setup();
    probe.mockRejectedValueOnce(new CatalogoSieProcessingError("invalid"));
    expect(await publish(await validInput())).toMatchObject({ ok: false, status: 400 });
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it.each([
    ["capacity", 503],
    ["timeout", 504],
    ["internal", 500],
  ] as const)("no persiste tras un fallo %s y conserva el estado %i", async (kind, status) => {
    const { repository, probe, publish } = setup();
    probe.mockRejectedValueOnce(new CatalogoSieProcessingError(kind));
    expect(await publish(await validInput())).toMatchObject({ ok: false, status });
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it("no expone detalles internos de errores inesperados ni persiste el documento", async () => {
    const { repository, probe, publish } = setup();
    probe.mockRejectedValueOnce(new Error("detalle privado del servidor"));
    expect(await publish(await validInput())).toEqual({
      ok: false,
      status: 500,
      error: "No se pudo completar el procesamiento documental.",
    });
    expect(repository.publish).not.toHaveBeenCalled();
  });

  it("delega el original, el actor y la revisión al puerto y conserva el conflicto", async () => {
    const { repository, publish } = setup();
    const input = await validInput();
    const conflict = { ok: false, status: 409, error: "Conflicto" } as const;
    repository.publish.mockResolvedValueOnce(conflict);
    expect(await publish(input)).toEqual(conflict);
    expect(repository.publish).toHaveBeenCalledWith(
      input,
      expect.objectContaining({ extension: "pdf", tamanoBytes: input.bytes.length })
    );
  });
});
