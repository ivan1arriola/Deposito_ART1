import type { StockDashboardData } from "@/types/views";

export interface PrestamoReturnDraft {
  prestamo: StockDashboardData["prestamos"][number];
  fechaDevolucion: string;
}
