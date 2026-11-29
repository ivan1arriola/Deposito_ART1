import { useMemo } from "react";
import { formatUruguayanCi } from "@/lib/ci";
import { apellidosLabel, nombresLabel } from "@/lib/formatters";
import { buildSearchIndex, filterSearchIndex } from "@/lib/search-index";
import type { OficialSuboficial, Personal } from "@/types/entities";
import type { RegistroPersonalOption } from "./RegistroPersonalOption";

export function useRegistroPersonalOptions(
  personal: Personal[],
  mandos: OficialSuboficial[],
  query: string
) {
  const options = useMemo(() => {
    const subalternos = personal.map((persona) => ({
      ci: persona.ci,
      label: `${persona.rango.abreviacion} ${apellidosLabel(persona)}, ${nombresLabel(persona)}`
        .replace(/\s+/g, " ")
        .trim(),
      batteryLabel: persona.bateria?.nombre ?? null,
    }));
    const oficiales = mandos.map((registro) => ({
      ci: registro.ci,
      label: `${registro.gradoMando.abreviacion} ${registro.apellido}, ${registro.nombre}`
        .replace(/\s+/g, " ")
        .trim(),
      batteryLabel: null,
    }));
    return [...subalternos, ...oficiales].sort((a, b) =>
      a.label.localeCompare(b.label, "es", { sensitivity: "base" })
    );
  }, [personal, mandos]);
  const index = useMemo(
    () =>
      buildSearchIndex<RegistroPersonalOption>(options, {
        text: (persona) => `${persona.label} ${persona.batteryLabel ?? ""}`,
        digits: (persona) => `${persona.ci} ${formatUruguayanCi(persona.ci)}`,
      }),
    [options]
  );
  const visible = useMemo(() => filterSearchIndex(index, query), [index, query]);

  return { options, visible };
}
