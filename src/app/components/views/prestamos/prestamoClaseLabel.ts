import type { PrestamoClase } from "@/types/forms";

export function prestamoClaseLabel(value: PrestamoClase) {
  if (value === "EXTERNO") return "Préstamo externo";
  if (value === "PENDIENTE") return "Destinatario pendiente";
  return "Préstamo interno";
}
