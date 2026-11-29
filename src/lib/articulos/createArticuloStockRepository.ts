import type { Prisma, PrismaClient } from "@/generated/prisma/client";
import { calcularStockArticulo, lockArticulosForUpdate } from "@/lib/stock-calc";
import type { ArticuloStockRepository } from "./ArticuloStockRepository";

export function createArticuloStockRepository(
  tx: Prisma.TransactionClient | PrismaClient
): ArticuloStockRepository {
  return {
    bloquear: (articuloIds) => lockArticulosForUpdate(tx, articuloIds),
    obtener: (articuloId) => calcularStockArticulo(articuloId, tx),
  };
}
