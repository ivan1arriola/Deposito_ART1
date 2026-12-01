import type { ArticuloEntregaHistorialEntry } from "@/lib/articulo-entregas-history";

export type EntregaRowProps = {
  entrega: ArticuloEntregaHistorialEntry;
  isAdmin: boolean;
  onView: (entrega: ArticuloEntregaHistorialEntry) => void;
  onPrint: (entrega: ArticuloEntregaHistorialEntry) => void;
  onDelete: (entrega: ArticuloEntregaHistorialEntry) => void;
};
