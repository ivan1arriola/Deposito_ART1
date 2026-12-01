import type { CatalogoSieInventarioFiltro } from "./CatalogoSieInventarioFiltro";
import type { CatalogoSieInventarioSeccion } from "./CatalogoSieInventarioSeccion";

export type CatalogoSieInventarioFisico = {
  format: "inventarioFisico";
  organismo: string;
  titulo: string;
  fechaEmision: string;
  deposito: string;
  filtros: CatalogoSieInventarioFiltro[];
  secciones: CatalogoSieInventarioSeccion[];
  subtotalGeneral: number | null;
  total: number | null;
};
