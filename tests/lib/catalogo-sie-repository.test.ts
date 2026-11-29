import { beforeEach, describe, expect, it, vi } from "vitest";
import { prismaCatalogoSieRepository } from "@/lib/server/catalogo-sie/prismaCatalogoSieRepository";

const tx = vi.hoisted(() => ({
  catalogoSie: {
    findUnique: vi.fn(),
    createMany: vi.fn(),
    findUniqueOrThrow: vi.fn(),
    updateMany: vi.fn(),
  },
  auditoria: { create: vi.fn() },
}));

vi.mock("@/lib/prisma", () => ({
  prisma: { $transaction: (run: (client: typeof tx) => unknown) => run(tx) },
}));

const input = {
  fileName: "catalogo.pdf",
  bytes: Buffer.from("original"),
  actorUserId: "admin",
  expectedRevision: 0,
};
const document = {
  nombreArchivo: input.fileName,
  extension: "pdf" as const,
  mimeType: "application/pdf",
  tamanoBytes: input.bytes.length,
  sha256: "hash",
};

describe("Persistencia concurrente del catálogo SIE", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    tx.catalogoSie.findUnique.mockResolvedValue(null);
  });

  it("devuelve conflicto si otro administrador realizó la primera publicación", async () => {
    tx.catalogoSie.createMany.mockResolvedValue({ count: 0 });
    const result = await prismaCatalogoSieRepository.publish(input, document);
    expect(result).toMatchObject({ ok: false, status: 409 });
    expect(tx.catalogoSie.createMany).toHaveBeenCalledWith({
      data: expect.objectContaining({ catalogoId: 1, revision: 1 }),
      skipDuplicates: true,
    });
    expect(tx.auditoria.create).not.toHaveBeenCalled();
    expect(tx.catalogoSie.updateMany).not.toHaveBeenCalled();
  });

  it("registra la auditoría de la primera publicación exitosa", async () => {
    tx.catalogoSie.createMany.mockResolvedValue({ count: 1 });
    tx.catalogoSie.findUniqueOrThrow.mockResolvedValue({
      ...document,
      revision: 1,
      subidoAt: new Date("2026-11-29T00:00:00Z"),
      subidoPor: null,
    });
    expect(await prismaCatalogoSieRepository.publish(input, document)).toMatchObject({
      ok: true,
      metadata: { revision: 1 },
    });
    expect(tx.auditoria.create).toHaveBeenCalledWith({
      data: expect.objectContaining({ accion: "CATALOGO_SIE_PUBLICAR", usuarioId: "admin" }),
    });
  });

  it("no oculta otros fallos de persistencia como conflictos de revisión", async () => {
    tx.catalogoSie.createMany.mockRejectedValue(new Error("Base de datos no disponible"));
    await expect(prismaCatalogoSieRepository.publish(input, document)).rejects.toThrow(
      "Base de datos no disponible"
    );
    expect(tx.auditoria.create).not.toHaveBeenCalled();
  });
});
