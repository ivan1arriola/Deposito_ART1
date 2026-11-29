import { getTodayDateInput } from "@/lib/date-helpers";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

function splitExternalDraftName(value: string) {
  const [apellido = "", nombre = ""] = value.split(",");
  return {
    apellido: apellido.trim(),
    nombre: nombre.trim(),
  };
}

export function createPrestamoEditDraft(prestamo: PrestamoEditDraft["prestamo"]): PrestamoEditDraft {
  const externalName = splitExternalDraftName(prestamo.destinatarioNombre);
  return {
    prestamo,
    clasePrestamo: prestamo.clasePrestamo,
    destinatarioTipo:
      prestamo.destinatarioTipo && prestamo.destinatarioTipo !== "EXTERNO"
        ? prestamo.destinatarioTipo
        : "PERSONAL",
    destinatarioCi: prestamo.clasePrestamo === "INTERNO" ? (prestamo.destinatarioCi ?? "") : "",
    destinatarioExternoGrado:
      prestamo.clasePrestamo === "EXTERNO" ? (prestamo.destinatarioGrado ?? "") : "",
    destinatarioExternoNombre: prestamo.clasePrestamo === "EXTERNO" ? externalName.nombre : "",
    destinatarioExternoApellido:
      prestamo.clasePrestamo === "EXTERNO" ? externalName.apellido : "",
    destinatarioExternoCi:
      prestamo.clasePrestamo === "EXTERNO" ? (prestamo.destinatarioCi ?? "") : "",
    destinatarioExternoUnidadDestino:
      prestamo.clasePrestamo === "EXTERNO" ? (prestamo.destinatarioUnidadDestino ?? "") : "",
    fechaPrestamo: prestamo.fechaPrestamo || getTodayDateInput(),
    fechaEstimadaDevolucionTexto: prestamo.fechaEstimadaDevolucionTexto ?? "",
    fechaDevolucion: prestamo.fechaDevolucion || getTodayDateInput(),
    comentarios: prestamo.comentarios ?? "",
    motivo: "",
    equipos: prestamo.equipos.map((equipo) => ({
      equipoId: equipo.equipoId,
      nombre: equipo.nombre,
      cantidad: String(equipo.cantidad),
      estadoEntrega: equipo.estadoEntrega,
      comentarioEntrega: equipo.comentarioEntrega ?? "",
      estadoDevolucion: equipo.estadoDevolucion ?? equipo.estadoEntrega,
      comentarioDevolucion: equipo.comentarioDevolucion ?? "",
    })),
  };
}
