import { useMemo } from "react";
import type { Rango } from "@/types/entities";

export function useRankCatalog(
  rangos: Rango[],
  rangosOficiales: Rango[],
  rangosSuboficiales: Rango[]
) {
  return useMemo(
    () =>
      [
        ...rangosOficiales.map((rango) => ({ ...rango, tipo: "OFICIAL" as const })),
        ...rangosSuboficiales.map((rango) => ({ ...rango, tipo: "SUBOFICIAL" as const })),
        ...rangos.map((rango) => ({ ...rango, tipo: "SUBALTERNO" as const })),
      ].sort((a, b) => {
        const tipoOrder = { OFICIAL: 0, SUBOFICIAL: 1, SUBALTERNO: 2 } as const;
        if (tipoOrder[a.tipo] !== tipoOrder[b.tipo]) return tipoOrder[a.tipo] - tipoOrder[b.tipo];
        if (a.orden !== b.orden) return a.orden - b.orden;
        return a.rangoId - b.rangoId;
      }),
    [rangos, rangosOficiales, rangosSuboficiales]
  );
}
