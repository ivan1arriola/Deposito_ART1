import type { PrestamoEstadoEquipo } from "@/types/forms";

export type PrestamoReturnHandler = (
  prestamoId: string,
  fechaDevolucion: string,
  equipos?: Array<{
    equipoId: string;
    estadoDevolucion: PrestamoEstadoEquipo;
    comentarioDevolucion?: string;
  }>
) => void;
