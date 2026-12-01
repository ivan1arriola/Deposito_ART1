import { isValidUruguayanCi } from "@/lib/ci";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function validatePrestamoEditDraft(editDialog: PrestamoEditDraft): string | null {
  if (!editDialog.motivo.trim()) {
    return "Debes indicar el motivo de la correccion.";
  }
  if (
    editDialog.equipos.some((equipo) => {
      const cantidad = Number(equipo.cantidad);
      return !Number.isInteger(cantidad) || cantidad <= 0;
    })
  ) {
    return "Todas las cantidades deben ser enteros mayores a 0.";
  }
  if (editDialog.clasePrestamo === "INTERNO" && editDialog.destinatarioCi.trim() === "") {
    return "Debes seleccionar un destinatario interno.";
  }
  if (editDialog.clasePrestamo === "EXTERNO") {
    if (
      !editDialog.destinatarioExternoGrado.trim() ||
      !editDialog.destinatarioExternoNombre.trim() ||
      !editDialog.destinatarioExternoApellido.trim() ||
      !editDialog.destinatarioExternoUnidadDestino.trim()
    ) {
      return "Completa grado, nombre, apellido y unidad de destino del destinatario externo.";
    }
    if (!isValidUruguayanCi(editDialog.destinatarioExternoCi.trim())) {
      return "La CI del destinatario externo no es válida.";
    }
  }
  return null;
}
