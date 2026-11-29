import { beforeEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { publishCatalogoSie } from "@/lib/server/catalogo-sie/catalogo-sie-service";

const mocks = vi.hoisted(() => ({
  probe: vi.fn(),
  publish: vi.fn(),
  getMetadata: vi.fn(),
  getBinary: vi.fn(),
}));

vi.mock("@/lib/server/catalogo-sie/catalogo-sie-parser", () => ({
  probeCatalogoSieParsable: mocks.probe,
}));

vi.mock("@/lib/server/catalogo-sie/prismaCatalogoSieRepository", () => ({
  prismaCatalogoSieRepository: {
    publish: mocks.publish,
    getMetadata: mocks.getMetadata,
    getBinary: mocks.getBinary,
  },
}));

async function input() {
  const pdf = await PDFDocument.create();
  pdf.addPage();
  return {
    fileName: "catalogo.pdf",
    bytes: Buffer.from(await pdf.save()),
    actorUserId: "admin",
    expectedRevision: 2,
  };
}

describe("Adaptador actual de publicación SIE", () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it("delega la validación y conserva el resultado de persistencia", async () => {
    const document = await input();
    const conflict = { ok: false, status: 409, error: "Conflicto" };
    mocks.probe.mockResolvedValue(undefined);
    mocks.publish.mockResolvedValue(conflict);

    await expect(publishCatalogoSie(document)).resolves.toEqual(conflict);
    expect(mocks.probe).toHaveBeenCalledWith("pdf", document.bytes);
    expect(mocks.publish).toHaveBeenCalledWith(
      document,
      expect.objectContaining({ extension: "pdf" })
    );
  });

  it("clasifica el fallo del parser sin exponer detalles ni persistir", async () => {
    mocks.probe.mockRejectedValue(new Error("detalle privado"));
    await expect(publishCatalogoSie(await input())).resolves.toEqual({
      ok: false,
      status: 400,
      error: "Archivo inválido o dañado.",
    });
    expect(mocks.publish).not.toHaveBeenCalled();
  });
});
