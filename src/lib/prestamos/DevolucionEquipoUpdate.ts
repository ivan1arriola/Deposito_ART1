import type { PrestamoEstadoEquipo } from "@/types/forms/PrestamoEstadoEquipo";

export interface DevolucionEquipoUpdate {
  movimientoId: bigint;
  equipoId: bigint;
  estadoDevolucion: PrestamoEstadoEquipo;
  comentarioDevolucion: string | null;
}
