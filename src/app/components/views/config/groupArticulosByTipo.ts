import type { Articulo, TipoArticulo } from "@/types/entities";
import { ARTICULO_TIPO_LABEL } from "./articuloTipoLabel";

export function groupArticulosByTipo(articulos: Articulo[]) {
  return (Object.keys(ARTICULO_TIPO_LABEL) as TipoArticulo[])
    .map((tipo) => ({
      tipo,
      articulos: articulos
        .filter((articulo) => articulo.tipo === tipo)
        .sort((a, b) => a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })),
    }))
    .filter((group) => group.articulos.length > 0);
}
