import { calcularStockArticulo, lockArticulosForUpdate } from "@/lib/stock-calc";
import type { ArticuloStockRepository } from "./ArticuloStockRepository";

export function createArticuloStockRepository(
  tx: Parameters<typeof calcularStockArticulo>[1]
): ArticuloStockRepository {
  return {
    bloquear: (articuloIds) => lockArticulosForUpdate(tx, articuloIds),
    obtener: (articuloId) => calcularStockArticulo(articuloId, tx),
  };
}
