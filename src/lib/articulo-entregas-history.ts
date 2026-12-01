import { normalizeSearchText } from "@/lib/spanish-text";

export interface ArticuloEntregaHistorialItem {
  articuloId: number;
  nombre: string;
  tipo: string;
  cantidad: number;
}

export interface ArticuloEntregaHistorialEntry {
  articuloEntregaPersonalId: string;
  personalCi: string;
  personalLabel: string;
  ordenanteCi: string;
  ordenanteLabel: string;
  usuarioEntregaId: string;
  usuarioEntregaLabel: string;
  fecha: string;
  comentario: string | null;
  equipos: ArticuloEntregaHistorialItem[];
}

export type ArticuloEntregaHistorialFilters = {
  searchTerm?: string;
  startDate?: string;
  endDate?: string;
};

export function filterArticuloEntregasHistorial(
  entregas: ArticuloEntregaHistorialEntry[],
  filters: ArticuloEntregaHistorialFilters
) {
  const term = normalizeSearchText(filters.searchTerm ?? "");
  const startDate = filters.startDate?.trim() ?? "";
  const endDate = filters.endDate?.trim() ?? "";
  // Una cédula escrita con puntos o guion ("1.234.567-2") se compara solo por dígitos.
  const ciTerm = /^[\d.\-\s]+$/.test(term) ? term.replace(/\D/g, "") : term;
  const hasCi = (ci: string) => ciTerm !== "" && ci.includes(ciTerm);
  const has = (value: string | null | undefined) => normalizeSearchText(value ?? "").includes(term);

  return entregas.filter((entrega) => {
    if (term !== "") {
      const matches =
        has(entrega.personalLabel) ||
        hasCi(entrega.personalCi) ||
        has(entrega.ordenanteLabel) ||
        hasCi(entrega.ordenanteCi) ||
        entrega.equipos.some((equipo) => has(equipo.nombre)) ||
        has(entrega.comentario);
      if (!matches) return false;
    }
    if (startDate !== "" && entrega.fecha < startDate) return false;
    if (endDate !== "" && entrega.fecha > endDate) return false;
    return true;
  });
}

export function totalUnidadesEntrega(entrega: ArticuloEntregaHistorialEntry) {
  return entrega.equipos.reduce((total, equipo) => total + equipo.cantidad, 0);
}

/** Métricas del conjunto recibido: úsese con el resultado ya filtrado (pantalla e impresión). */
export function summarizeArticuloEntregas(entregas: ArticuloEntregaHistorialEntry[]) {
  return {
    entregas: entregas.length,
    unidades: entregas.reduce((total, entrega) => total + totalUnidadesEntrega(entrega), 0),
    personas: new Set(entregas.map((entrega) => entrega.personalCi)).size,
    articulosDistintos: new Set(
      entregas.flatMap((entrega) => entrega.equipos.map((equipo) => equipo.articuloId))
    ).size,
  };
}

export function describeDateRange(
  startDate: string | undefined,
  endDate: string | undefined,
  format: (value: string) => string
) {
  const from = startDate?.trim() ?? "";
  const to = endDate?.trim() ?? "";
  if (from && to) return `Del ${format(from)} al ${format(to)}`;
  if (from) return `Desde el ${format(from)}`;
  if (to) return `Hasta el ${format(to)}`;
  return "Todas las fechas";
}
