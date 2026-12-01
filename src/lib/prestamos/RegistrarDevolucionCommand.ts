import type { PrestamoEstadoEquipo } from "@/types/forms/PrestamoEstadoEquipo";
import type { DevolucionEquipoInput } from "./DevolucionEquipoInput";

export interface RegistrarDevolucionCommand {
  existing: {
    movimientoId: bigint;
    equipos: ReadonlyArray<{ equipoId: bigint; estadoEntrega: PrestamoEstadoEquipo }>;
    prestamoActivo: {
      reciboNumero: string;
      fechaEstimadaDevolucionTexto: string | null;
    } | null;
  };
  devolucionInputByEquipoId: ReadonlyMap<string, DevolucionEquipoInput>;
  fechaDevolucion: Date;
  usuarioId: string;
}
