import type { DevolucionEquipoUpdate } from "./DevolucionEquipoUpdate";
import type { DevolucionHistorialInput } from "./DevolucionHistorialInput";

export interface PrestamoDevolucionRepository {
  actualizarEquipos: (equipos: DevolucionEquipoUpdate[]) => Promise<void>;
  crearHistorial: (data: DevolucionHistorialInput) => Promise<void>;
  eliminarActivo: (movimientoId: bigint) => Promise<void>;
}
