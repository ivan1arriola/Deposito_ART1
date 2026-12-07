const LABELS: Record<string, string> = {
  ENTREGA: "Entrega",
  DEVOLUCION: "Devolución",
  ASIGNACION: "Asignación",
  PRESTAMO: "Préstamo",
  DEVOLUCION_PRESTAMO: "Devolución de préstamo",
  INGRESO: "Ingreso de stock",
  EGRESO: "Egreso de stock",
};

export function movementTypeLabel(tipo: string): string {
  return LABELS[tipo] ?? tipo;
}
