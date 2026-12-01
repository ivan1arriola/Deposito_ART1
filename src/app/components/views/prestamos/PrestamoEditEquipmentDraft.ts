import type { PrestamoEstadoEquipo } from "@/types/forms";

export interface PrestamoEditEquipmentDraft {
  equipoId: string;
  nombre: string;
  cantidad: string;
  estadoEntrega: PrestamoEstadoEquipo;
  comentarioEntrega: string;
  estadoDevolucion: PrestamoEstadoEquipo;
  comentarioDevolucion: string;
}
