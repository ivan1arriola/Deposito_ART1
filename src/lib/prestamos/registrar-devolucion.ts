import type { PrestamoDevolucionRepository } from "./PrestamoDevolucionRepository";
import type { RegistrarDevolucionCommand } from "./RegistrarDevolucionCommand";

export async function executeRegistrarDevolucion(
  repository: PrestamoDevolucionRepository,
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
    await repository.actualizarEquipos(equipoUpdates);
  }

  await repository.crearHistorial({
    movimientoId: existing.movimientoId,
    reciboNumero:
      existing.prestamoActivo?.reciboNumero ??
      `PR-${existing.movimientoId.toString().padStart(8, "0")}`,
    fechaDevolucion,
    fechaEstimadaDevolucionTexto: existing.prestamoActivo?.fechaEstimadaDevolucionTexto ?? null,
    usuarioRecibeDevolucionId: usuarioId,
  });

  await repository.eliminarActivo(existing.movimientoId);
}
