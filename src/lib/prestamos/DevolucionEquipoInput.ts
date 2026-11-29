import type { PrestamoEstadoEquipo } from "@/types/forms/PrestamoEstadoEquipo";

export interface DevolucionEquipoInput {
  estadoDevolucion: PrestamoEstadoEquipo;
  comentarioDevolucion: string;
}
