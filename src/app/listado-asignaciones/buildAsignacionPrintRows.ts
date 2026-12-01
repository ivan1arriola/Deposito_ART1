import { formatDateOnlyFromDate } from "@/lib/date-helpers";
import { extractEntidadLabelFromUnidadDestino } from "@/lib/entidades-beneficiarias";
import type { AsignacionPrintMovimiento } from "./AsignacionPrintMovimiento";

export function buildAsignacionPrintRows(
  movimientos: AsignacionPrintMovimiento[],
  soloEquipos: boolean
) {
  return movimientos
    .map((movimiento) => {
      let clase = "INTERNO";
      let nombre = "";

      if (movimiento.destinatarioRecinto) {
        clase = movimiento.destinatarioRecinto.clase;
        nombre = movimiento.destinatarioRecinto.nombre;
      } else if (movimiento.destinatarioExterno) {
        const personaExterna = movimiento.destinatarioExterno.personaExterna;
        const entidad = personaExterna
          ? extractEntidadLabelFromUnidadDestino(personaExterna.unidadDestino)
          : null;
        if (entidad) {
          clase = entidad.clase;
          nombre = entidad.nombre;
        } else {
          clase = "EXTERNO";
          nombre = personaExterna
            ? `${personaExterna.apellido} ${personaExterna.nombre}`.trim()
            : "Persona Externa";
        }
      }

      return {
        movimientoId: movimiento.movimientoId.toString(),
        fecha: formatDateOnlyFromDate(movimiento.fecha) ?? "",
        clase,
        nombre,
        equipos: movimiento.equipos.map((detail) => ({
          equipo: detail.equipo.nombre,
          cantidad: detail.cantidad,
        })),
        articulos: soloEquipos
          ? []
          : (movimiento.articulos ?? []).map((detail) => ({
              equipo: `${detail.articulo.nombre} (Art. ${detail.articulo.tipo})`,
              cantidad: detail.cantidad,
            })),
        observaciones: movimiento.observaciones,
      };
    })
    .filter((row) => row.nombre !== "" && (!soloEquipos || row.equipos.length > 0));
}
