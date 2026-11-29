import { describe, expect, it, vi } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { executeRegistrarDevolucion } from "@/lib/prestamos/registrar-devolucion";
import type { RegistrarDevolucionCommand } from "@/lib/prestamos/RegistrarDevolucionCommand";

function fixture() {
  const tx = {
    $executeRaw: vi.fn().mockResolvedValue(1),
    prestamoHistorial: { create: vi.fn().mockResolvedValue({}) },
    prestamoActivo: { delete: vi.fn().mockResolvedValue({}) },
  };
  const command: RegistrarDevolucionCommand = {
    existing: {
      movimientoId: 42n,
      equipos: [
        { equipoId: 1n, estadoEntrega: "BUENO" },
        { equipoId: 2n, estadoEntrega: "REGULAR" },
      ],
      prestamoActivo: { reciboNumero: "PR-42", fechaEstimadaDevolucionTexto: "Diciembre" },
    },
    devolucionInputByEquipoId: new Map([
      ["1", { estadoDevolucion: "MALO", comentarioDevolucion: "Revisar" }],
    ]),
    fechaDevolucion: new Date("2026-11-29"),
    usuarioId: "usuario-prueba",
  };
  return { tx, command, client: tx as unknown as Prisma.TransactionClient };
}

describe("comando de devolución de préstamo", () => {
  it("actualiza equipos, crea historial y elimina el préstamo activo en orden", async () => {
    const { tx, command, client } = fixture();
    await executeRegistrarDevolucion(client, command);
    expect(tx.$executeRaw).toHaveBeenCalledTimes(1);
    expect(tx.prestamoHistorial.create).toHaveBeenCalledWith({
      data: {
        movimientoId: 42n,
        reciboNumero: "PR-42",
        fechaDevolucion: command.fechaDevolucion,
        fechaEstimadaDevolucionTexto: "Diciembre",
        usuarioRecibeDevolucionId: "usuario-prueba",
      },
    });
    expect(tx.prestamoActivo.delete).toHaveBeenCalledWith({ where: { movimientoId: 42n } });
    expect(tx.$executeRaw.mock.invocationCallOrder[0]).toBeLessThan(
      tx.prestamoHistorial.create.mock.invocationCallOrder[0]
    );
    expect(tx.prestamoHistorial.create.mock.invocationCallOrder[0]).toBeLessThan(
      tx.prestamoActivo.delete.mock.invocationCallOrder[0]
    );
  });

  it("omite la actualización de equipos si no hay equipos", async () => {
    const { tx, command, client } = fixture();
    command.existing.equipos = [];
    await executeRegistrarDevolucion(client, command);
    expect(tx.$executeRaw).not.toHaveBeenCalled();
    expect(tx.prestamoHistorial.create).toHaveBeenCalledTimes(1);
    expect(tx.prestamoActivo.delete).toHaveBeenCalledTimes(1);
  });

  it("propaga el error de persistencia sin eliminar el préstamo activo", async () => {
    const { tx, command, client } = fixture();
    tx.prestamoHistorial.create.mockRejectedValueOnce(new Error("Fallo de persistencia"));
    await expect(executeRegistrarDevolucion(client, command)).rejects.toThrow(
      "Fallo de persistencia"
    );
    expect(tx.prestamoActivo.delete).not.toHaveBeenCalled();
  });

  it("conserva el número de recibo de respaldo", async () => {
    const { tx, command, client } = fixture();
    command.existing.prestamoActivo = null;
    await executeRegistrarDevolucion(client, command);
    expect(tx.prestamoHistorial.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        reciboNumero: "PR-00000042",
        fechaEstimadaDevolucionTexto: null,
      }),
    });
  });
});
