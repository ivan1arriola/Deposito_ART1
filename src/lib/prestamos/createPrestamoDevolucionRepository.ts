import { Prisma } from "@/generated/prisma/client";
import type { PrestamoDevolucionRepository } from "./PrestamoDevolucionRepository";

export function createPrestamoDevolucionRepository(
  tx: Prisma.TransactionClient
): PrestamoDevolucionRepository {
  return {
    actualizarEquipos: async (equipoUpdates) => {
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
    },
    crearHistorial: async (data) => {
      await tx.prestamoHistorial.create({ data });
    },
    eliminarActivo: async (movimientoId) => {
      await tx.prestamoActivo.delete({ where: { movimientoId } });
    },
  };
}
