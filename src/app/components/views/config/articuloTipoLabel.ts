import type { TipoArticulo } from "@/types/entities";

// El orden de las claves define el orden de grupos y opciones.
export const ARTICULO_TIPO_LABEL: Record<TipoArticulo, string> = {
  OFICINA: "Oficina",
  LIMPIEZA: "Limpieza",
};
