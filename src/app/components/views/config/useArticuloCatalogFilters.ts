import { useMemo, useState } from "react";
import { normalizeSearchText as normalize } from "@/lib/spanish-text";
import type { Articulo, TipoArticulo } from "@/types/entities";
import { groupArticulosByTipo } from "./groupArticulosByTipo";

export function useArticuloCatalogFilters(articulos: Articulo[]) {
  const [query, setQuery] = useState("");
  const [tipo, setTipo] = useState<TipoArticulo | "TODOS">("TODOS");

  const groups = useMemo(() => {
    const needle = normalize(query);
    return groupArticulosByTipo(
      articulos.filter(
        (a) => (tipo === "TODOS" || a.tipo === tipo) && normalize(a.nombre).includes(needle)
      )
    );
  }, [articulos, query, tipo]);

  return {
    query,
    setQuery,
    tipo,
    setTipo,
    groups,
    visibleCount: groups.reduce((total, group) => total + group.articulos.length, 0),
    isFiltering: query.trim() !== "" || tipo !== "TODOS",
    clear: () => {
      setQuery("");
      setTipo("TODOS");
    },
  };
}
