import type { PrestamoEstadoEquipo } from "@/types/forms";

export interface PrestamoReturnItemDraft {
  estadoDevolucion: PrestamoEstadoEquipo;
  comentarioDevolucion: string;
}
