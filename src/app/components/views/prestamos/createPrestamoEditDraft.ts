import { getTodayDateInput } from "@/lib/date-helpers";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

function splitExternalDraftName(value: string) {
  const [apellido = "", nombre = ""] = value.split(",");
  return {
    apellido: apellido.trim(),
    nombre: nombre.trim(),
  };
}

type Loan = PrestamoEditDraft["prestamo"];

export function createPrestamoEditDraft(prestamo: Loan): PrestamoEditDraft {
  const externalName = splitExternalDraftName(prestamo.destinatarioNombre);
  const external = prestamo.clasePrestamo === "EXTERNO";
  return {
    prestamo,
    clasePrestamo: prestamo.clasePrestamo,
    destinatarioTipo:
      prestamo.destinatarioTipo && prestamo.destinatarioTipo !== "EXTERNO"
        ? prestamo.destinatarioTipo
        : "PERSONAL",
    destinatarioCi: prestamo.clasePrestamo === "INTERNO" ? (prestamo.destinatarioCi ?? "") : "",
    destinatarioExternoGrado: external ? (prestamo.destinatarioGrado ?? "") : "",
    destinatarioExternoNombre: external ? externalName.nombre : "",
    destinatarioExternoApellido: external ? externalName.apellido : "",
    destinatarioExternoCi: external ? (prestamo.destinatarioCi ?? "") : "",
    destinatarioExternoUnidadDestino: external ? (prestamo.destinatarioUnidadDestino ?? "") : "",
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
