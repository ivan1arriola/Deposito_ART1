import { describe, expect, it, vi } from "vitest";
import type { Prisma } from "@/generated/prisma/client";
import { executeRegistrarDevolucion } from "@/lib/prestamos/registrar-devolucion";
import { createPrestamoDevolucionRepository } from "@/lib/prestamos/createPrestamoDevolucionRepository";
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
  const repository = createPrestamoDevolucionRepository(tx as unknown as Prisma.TransactionClient);
  return { tx, command, repository };
}

describe("comando de devolución de préstamo", () => {
  it("calcula las condiciones de devolución sin depender de Prisma", async () => {
    const { command } = fixture();
    const repository = {
      actualizarEquipos: vi.fn().mockResolvedValue(undefined),
      crearHistorial: vi.fn().mockResolvedValue(undefined),
      eliminarActivo: vi.fn().mockResolvedValue(undefined),
    };

    await executeRegistrarDevolucion(repository, command);

    expect(repository.actualizarEquipos).toHaveBeenCalledWith([
      {
        movimientoId: 42n,
        equipoId: 1n,
        estadoDevolucion: "MALO",
        comentarioDevolucion: "Revisar",
      },
      {
        movimientoId: 42n,
        equipoId: 2n,
        estadoDevolucion: "REGULAR",
        comentarioDevolucion: null,
      },
    ]);
    expect(repository.eliminarActivo).toHaveBeenCalledWith(42n);
  });

  it("actualiza equipos, crea historial y elimina el préstamo activo en orden", async () => {
    const { tx, command, repository } = fixture();
    await executeRegistrarDevolucion(repository, command);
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
    const { tx, command, repository } = fixture();
    command.existing.equipos = [];
    await executeRegistrarDevolucion(repository, command);
    expect(tx.$executeRaw).not.toHaveBeenCalled();
    expect(tx.prestamoHistorial.create).toHaveBeenCalledTimes(1);
    expect(tx.prestamoActivo.delete).toHaveBeenCalledTimes(1);
  });

  it("propaga el error de persistencia sin eliminar el préstamo activo", async () => {
    const { tx, command, repository } = fixture();
    tx.prestamoHistorial.create.mockRejectedValueOnce(new Error("Fallo de persistencia"));
    await expect(executeRegistrarDevolucion(repository, command)).rejects.toThrow(
      "Fallo de persistencia"
    );
    expect(tx.prestamoActivo.delete).not.toHaveBeenCalled();
  });

  it("conserva el número de recibo de respaldo", async () => {
    const { tx, command, repository } = fixture();
    command.existing.prestamoActivo = null;
    await executeRegistrarDevolucion(repository, command);
    expect(tx.prestamoHistorial.create).toHaveBeenCalledWith({
      data: expect.objectContaining({
        reciboNumero: "PR-00000042",
        fechaEstimadaDevolucionTexto: null,
      }),
    });
  });
});
