import { apellidosLabel, nombresLabel } from "@/lib/formatters";
import { normalizeSearchText } from "@/lib/spanish-text";
import type { OficialSuboficial, Personal } from "@/types/entities";

function normalizeRankForActuante(value: string) {
  return normalizeSearchText(value.replace(/[º°]/g, ""));
}

function isSargentoRank(abreviacion: string) {
  const normalized = normalizeRankForActuante(abreviacion);
  return normalized.includes("sargento") || normalized.startsWith("sgto");
}

export function buildActuanteOptions(
  oficialesSuboficiales: OficialSuboficial[],
  personal: Personal[]
) {
  const oficialesYSuboficiales = oficialesSuboficiales.map((registro) => ({
    ci: registro.ci,
    label: `${registro.gradoMando.abreviacion} ${registro.apellido}, ${registro.nombre}`
      .replace(/\s+/g, " ")
      .trim(),
  }));

  const sargentos = personal
    .filter((persona) => isSargentoRank(persona.rango.abreviacion))
    .map((persona) => ({
      ci: persona.ci,
      label: `${persona.rango.abreviacion} ${apellidosLabel(persona)}, ${nombresLabel(persona)}`
        .replace(/\s+/g, " ")
        .trim(),
    }));

  const optionsByCi = new Map<string, { ci: string; label: string }>();
  for (const option of [...oficialesYSuboficiales, ...sargentos]) {
    if (!optionsByCi.has(option.ci)) {
      optionsByCi.set(option.ci, option);
    }
  }

  return Array.from(optionsByCi.values()).sort((a, b) =>
    a.label.localeCompare(b.label, "es", { sensitivity: "base" })
  );
}
