import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PDFDocument } from "pdf-lib";
import { CatalogoSieProcessingError } from "@/lib/server/catalogo-sie/CatalogoSieProcessingError";
import {
  publishCatalogoSie,
  renderPublishedCatalogoSie,
} from "@/lib/server/catalogo-sie/catalogo-sie-service";
import type { CatalogoSieMetadata } from "@/types/catalogo-sie";

const mocks = vi.hoisted(() => ({
  probe: vi.fn(),
  render: vi.fn(),
  workerProbe: vi.fn(),
  workerPreview: vi.fn(),
  publish: vi.fn(),
  getMetadata: vi.fn(),
  getBinary: vi.fn(),
}));

vi.mock("@/lib/server/catalogo-sie/catalogo-sie-parser", () => ({
  probeCatalogoSieParsable: mocks.probe,
  renderCatalogoSieVista: mocks.render,
}));

vi.mock("../../scripts/createSieWorkerProcessor", () => ({
  createSieWorkerProcessor: () => ({
    probe: mocks.workerProbe,
    preview: mocks.workerPreview,
  }),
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
    vi.stubEnv("CATALOGO_SIE_ISOLATED_PROCESSING", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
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

  it("utiliza el worker al habilitar el procesamiento aislado", async () => {
    vi.stubEnv("CATALOGO_SIE_ISOLATED_PROCESSING", "1");
    const document = await input();
    const conflict = { ok: false, status: 409, error: "Conflicto" };
    mocks.workerProbe.mockResolvedValue(undefined);
    mocks.publish.mockResolvedValue(conflict);

    await expect(publishCatalogoSie(document)).resolves.toEqual(conflict);
    expect(mocks.workerProbe).toHaveBeenCalledWith("pdf", document.bytes);
    expect(mocks.probe).not.toHaveBeenCalled();
  });

  it("no vuelve al parser local ni persiste ante saturación del worker", async () => {
    vi.stubEnv("CATALOGO_SIE_ISOLATED_PROCESSING", "1");
    mocks.workerProbe.mockRejectedValue(new CatalogoSieProcessingError("capacity"));
    await expect(publishCatalogoSie(await input())).resolves.toMatchObject({
      ok: false,
      status: 503,
    });
    expect(mocks.probe).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });

  it.each(["", "0", "true", "1"])(
    "selecciona el procesador de vista según configuración %s",
    async (flag) => {
      vi.stubEnv("CATALOGO_SIE_ISOLATED_PROCESSING", flag);
      const metadata: CatalogoSieMetadata = {
        revision: 2,
        nombreArchivo: "catalogo.pdf",
        extension: "pdf",
        mimeType: "application/pdf",
        tamanoBytes: 0,
        sha256: "hash",
        subidoAt: "2026-11-29T00:00:00Z",
        subidoPor: null,
      };
      const request = { extension: "pdf" as const, bytes: Buffer.alloc(0), metadata };
      const view = { kind: "pdf", metadata };
      mocks.render.mockResolvedValue(view);
      mocks.workerPreview.mockResolvedValue(view);

      await expect(renderPublishedCatalogoSie(request)).resolves.toEqual(view);
      const selected = flag === "1" ? mocks.workerPreview : mocks.render;
      const other = flag === "1" ? mocks.render : mocks.workerPreview;
      expect(selected).toHaveBeenCalledWith(request);
      expect(other).not.toHaveBeenCalled();
    }
  );

  it("no recurre al parser local si falla la vista del worker", async () => {
    vi.stubEnv("CATALOGO_SIE_ISOLATED_PROCESSING", "1");
    const metadata: CatalogoSieMetadata = {
      revision: 2,
      nombreArchivo: "catalogo.pdf",
      extension: "pdf",
      mimeType: "application/pdf",
      tamanoBytes: 0,
      sha256: "hash",
      subidoAt: "2026-11-29T00:00:00Z",
      subidoPor: null,
    };
    mocks.workerPreview.mockRejectedValue(new CatalogoSieProcessingError("timeout"));
    const request = { extension: "pdf" as const, bytes: Buffer.alloc(0), metadata };

    await expect(renderPublishedCatalogoSie(request)).rejects.toMatchObject({ kind: "timeout" });
    expect(mocks.render).not.toHaveBeenCalled();
    expect(mocks.publish).not.toHaveBeenCalled();
  });
});
