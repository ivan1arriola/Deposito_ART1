import type { Articulo } from "@/types/entities";
import { buildArticulosCatalogHtml } from "./articulosCatalogHtml";

export function printArticulosCatalog(articulos: Articulo[]) {
  const printWindow = window.open("", "_blank");
  if (!printWindow) return;

  printWindow.document.open();
  printWindow.document.write(buildArticulosCatalogHtml(articulos));
  printWindow.document.close();
}
