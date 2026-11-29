import type { PrestamoWithRelations } from "@/lib/prestamos";
import type { DevolucionEquipoInput } from "./DevolucionEquipoInput";

export interface RegistrarDevolucionCommand {
  existing: {
    movimientoId: bigint;
    equipos: ReadonlyArray<
      Pick<PrestamoWithRelations["equipos"][number], "equipoId" | "estadoEntrega">
    >;
    prestamoActivo: Pick<
      NonNullable<PrestamoWithRelations["prestamoActivo"]>,
      "reciboNumero" | "fechaEstimadaDevolucionTexto"
    > | null;
  };
  devolucionInputByEquipoId: ReadonlyMap<string, DevolucionEquipoInput>;
  fechaDevolucion: Date;
  usuarioId: string;
}
