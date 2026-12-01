import type { CatalogoSieInventarioItem } from "./CatalogoSieInventarioItem";

export type CatalogoSieInventarioSeccion = {
  titulo: string;
  items: CatalogoSieInventarioItem[];
  subtotal: number | null;
};
