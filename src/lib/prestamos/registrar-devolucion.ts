import { Prisma } from "@/generated/prisma/client";
import type { RegistrarDevolucionCommand } from "./RegistrarDevolucionCommand";

export async function executeRegistrarDevolucion(
  tx: Prisma.TransactionClient,
  command: RegistrarDevolucionCommand
) {
  const { existing, devolucionInputByEquipoId, fechaDevolucion, usuarioId } = command;
  const equipoUpdates = existing.equipos.map((equipo) => {
    const equipoId = equipo.equipoId.toString();
    const equipoUpdate = devolucionInputByEquipoId.get(equipoId) ?? {
      estadoDevolucion: equipo.estadoEntrega,
      comentarioDevolucion: "",
    };
    return {
      movimientoId: existing.movimientoId,
      equipoId: equipo.equipoId,
      estadoDevolucion: equipoUpdate.estadoDevolucion,
      comentarioDevolucion: equipoUpdate.comentarioDevolucion || null,
    };
  });

  if (equipoUpdates.length > 0) {
    const values = Prisma.join(
      equipoUpdates.map(
        (entry) =>
          Prisma.sql`(
          CAST(${entry.movimientoId} AS bigint),
          CAST(${entry.equipoId} AS bigint),
          CAST(${entry.estadoDevolucion} AS text),
          CAST(${entry.comentarioDevolucion} AS text)
        )`
      )
    );

    await tx.$executeRaw`
    UPDATE "movimiento_equipo" AS mi
    SET
      "estado_devolucion" = CAST(v."estado_devolucion" AS "public"."estado_equipo_prestamo"),
      "comentario_devolucion" = v."comentario_devolucion"
    FROM (
      VALUES ${values}
    ) AS v("movimiento_id", "equipo_id", "estado_devolucion", "comentario_devolucion")
    WHERE mi."movimiento_id" = v."movimiento_id"
      AND mi."equipo_id" = v."equipo_id"
  `;
  }

  await tx.prestamoHistorial.create({
    data: {
      movimientoId: existing.movimientoId,
      reciboNumero:
        existing.prestamoActivo?.reciboNumero ??
        `PR-${existing.movimientoId.toString().padStart(8, "0")}`,
      fechaDevolucion,
      fechaEstimadaDevolucionTexto:
        existing.prestamoActivo?.fechaEstimadaDevolucionTexto ?? null,
      usuarioRecibeDevolucionId: usuarioId,
    },
  });

  await tx.prestamoActivo.delete({
    where: { movimientoId: existing.movimientoId },
  });
}
