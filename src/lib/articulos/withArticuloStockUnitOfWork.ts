import type { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";
import type { ArticuloStockRepository } from "./ArticuloStockRepository";
import { createArticuloStockRepository } from "./createArticuloStockRepository";

export function withArticuloStockUnitOfWork<T>(
  work: (tx: Prisma.TransactionClient, stock: ArticuloStockRepository) => Promise<T>
): Promise<T> {
  return prisma.$transaction((tx) => work(tx, createArticuloStockRepository(tx)));
}
