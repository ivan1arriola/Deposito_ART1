import type { PrestamoStockEntry } from "@/types/views/PrestamoStockEntry";

export type PrestamoEquipoSource = Omit<
  PrestamoStockEntry["equipos"][number],
  "equipoId" | "nombre"
> & {
  equipo: { equipoId: bigint; nombre: string };
};
