import type { PrestamoDraft } from "@/types/forms";

export { buildActuanteOptions } from "../prestamos/buildActuanteOptions";
export { buildDestinatarioOptions } from "../prestamos/buildDestinatarioOptions";
export { ESTADO_OPTIONS } from "../prestamos/estado-options";
export { prestamoClaseLabel } from "../prestamos/prestamoClaseLabel";
export { reciboHref } from "../prestamos/reciboHref";

export function estadoBadgeClass(estado: "PENDIENTE" | "DEVUELTO") {
  return estado === "PENDIENTE" ? "bg-amber-100 text-amber-800" : "bg-emerald-100 text-emerald-800";
}

export function destinatarioTipoLabel(value: PrestamoDraft["destinatarioTipo"]) {
  if (value === "OFICIAL") return "Oficiales";
  if (value === "SUBOFICIAL") return "Suboficiales";
  return "Subalternos";
}
