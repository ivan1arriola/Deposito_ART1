import type { PrestamoStockEntry } from "@/types/views/PrestamoStockEntry";
import type { PrestamoEquipoSource } from "./PrestamoEquipoSource";

export function mapPrestamoEquipo(
  equipo: PrestamoEquipoSource
): PrestamoStockEntry["equipos"][number] {
  return {
    equipoId: equipo.equipo.equipoId.toString(),
    nombre: equipo.equipo.nombre,
    cantidad: equipo.cantidad,
    estadoEntrega: equipo.estadoEntrega,
    comentarioEntrega: equipo.comentarioEntrega,
    estadoDevolucion: equipo.estadoDevolucion,
    comentarioDevolucion: equipo.comentarioDevolucion,
  };
}
