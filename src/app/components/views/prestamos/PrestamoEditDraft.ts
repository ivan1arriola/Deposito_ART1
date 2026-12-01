import type { PrestamoClase } from "@/types/forms";
import type { StockDashboardData } from "@/types/views";
import type { PrestamoEditEquipmentDraft } from "./PrestamoEditEquipmentDraft";

export interface PrestamoEditDraft {
  prestamo: StockDashboardData["prestamos"][number];
  clasePrestamo: PrestamoClase;
  destinatarioTipo: "PERSONAL" | "OFICIAL" | "SUBOFICIAL";
  destinatarioCi: string;
  destinatarioExternoGrado: string;
  destinatarioExternoNombre: string;
  destinatarioExternoApellido: string;
  destinatarioExternoCi: string;
  destinatarioExternoUnidadDestino: string;
  fechaPrestamo: string;
  fechaEstimadaDevolucionTexto: string;
  fechaDevolucion: string;
  comentarios: string;
  motivo: string;
  equipos: PrestamoEditEquipmentDraft[];
}
