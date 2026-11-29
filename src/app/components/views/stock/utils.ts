import { computeEquipoStockTotals } from "@/lib/listado-equipos-unidad-data";
import type { StockDashboardData } from "@/types/views";
import type { StockSection } from "./types";

export { buildActuanteOptions } from "../prestamos/buildActuanteOptions";
export { buildDestinatarioOptions } from "../prestamos/buildDestinatarioOptions";
export { ESTADO_OPTIONS } from "../prestamos/estado-options";
export { prestamoClaseLabel } from "../prestamos/prestamoClaseLabel";
export { reciboHref } from "../prestamos/reciboHref";

export function historyBadgeClass(
  tipo:
    | "INGRESO"
    | "EGRESO"
    | "ENTREGA"
    | "DEVOLUCION"
    | "ASIGNACION"
    | "PRESTAMO"
    | "DEVOLUCION_PRESTAMO"
) {
  if (tipo === "INGRESO" || tipo === "DEVOLUCION" || tipo === "DEVOLUCION_PRESTAMO")
    return "bg-emerald-100 text-emerald-800";
  if (tipo === "ASIGNACION") return "bg-indigo-100 text-indigo-800";
  if (tipo === "PRESTAMO") return "bg-amber-100 text-amber-800";
  return "bg-rose-100 text-rose-800";
}

export function getStockSummaryMetrics(resumen: StockDashboardData["resumen"]) {
  const { totalSubalternos, totalAsignacion, totalPrestamo, totalDeposito, totalUnidad } =
    computeEquipoStockTotals(resumen);
  const itemsConStockDeposito = resumen.filter((equipo) => equipo.stockDeposito !== 0).length;
  const itemsNegativosDeposito = resumen.filter((equipo) => equipo.stockDeposito < 0).length;

  return {
    totalSubalternos,
    totalAsignacion,
    totalPrestamo,
    totalDeposito,
    totalUnidad,
    itemsConStockDeposito,
    itemsNegativosDeposito,
  };
}

export function getSectionViewConfig(section: StockSection) {
  return {
    showSummaryCards: section === "total" || section === "actual",
    showManualForm: section === "alta" || section === "baja",
    showStockTable: section === "total" || section === "actual",
    showHistory: section === "historial",
    showPrestamos: section === "prestamos",
    viewTitle:
      section === "total"
        ? "Total de equipos en la unidad"
        : section === "actual"
          ? "Stock interno de deposito"
          : section === "alta"
            ? "Alta de stock"
            : section === "baja"
              ? "Baja de stock"
              : section === "prestamos"
                ? "Préstamos de equipo"
                : "Historial de stock",
    stockTableTitle:
      section === "total"
        ? "Totales por equipo (subalternos + recintos + préstamo + depósito)"
        : "Stock interno de depósito por equipo",
  };
}
