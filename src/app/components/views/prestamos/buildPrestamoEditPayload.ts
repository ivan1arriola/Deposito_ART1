import type { PrestamoEditPayload } from "../formularios-prestamos/types";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function buildPrestamoEditPayload(editDialog: PrestamoEditDraft): PrestamoEditPayload {
  const motivo = editDialog.motivo.trim();
  const payloadItems = editDialog.equipos.map((equipo) => ({
    equipoId: equipo.equipoId,
    cantidad: Number(equipo.cantidad),
    estadoEntrega: equipo.estadoEntrega,
    comentarioEntrega: equipo.comentarioEntrega.trim() || undefined,
    estadoDevolucion:
      editDialog.prestamo.estado === "DEVUELTO" ? equipo.estadoDevolucion : undefined,
    comentarioDevolucion:
      editDialog.prestamo.estado === "DEVUELTO"
        ? equipo.comentarioDevolucion.trim() || undefined
        : undefined,
  }));

  return {
    clasePrestamo: editDialog.clasePrestamo,
    destinatarioTipo:
      editDialog.clasePrestamo === "INTERNO" ? editDialog.destinatarioTipo : undefined,
    destinatarioCi:
      editDialog.clasePrestamo === "INTERNO" ? editDialog.destinatarioCi.trim() : undefined,
    destinatarioExterno:
      editDialog.clasePrestamo === "EXTERNO"
        ? {
            grado: editDialog.destinatarioExternoGrado.trim(),
            nombre: editDialog.destinatarioExternoNombre.trim(),
            apellido: editDialog.destinatarioExternoApellido.trim(),
            ci: editDialog.destinatarioExternoCi.trim(),
            unidadDestino: editDialog.destinatarioExternoUnidadDestino.trim(),
          }
        : undefined,
    fechaPrestamo: editDialog.fechaPrestamo.trim(),
    fechaEstimadaDevolucionTexto: editDialog.fechaEstimadaDevolucionTexto.trim() || undefined,
    fechaDevolucion:
      editDialog.prestamo.estado === "DEVUELTO" ? editDialog.fechaDevolucion.trim() : undefined,
    comentarios: editDialog.comentarios.trim() || undefined,
    motivo,
    equipos: payloadItems,
  };
}
