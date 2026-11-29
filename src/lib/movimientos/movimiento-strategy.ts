import type { MovimientoStrategy } from "./MovimientoStrategy";

const personalStrategy: MovimientoStrategy = {
  acceptsRecipient: (tipo) => tipo === "PERSONAL",
  acceptsArticles: false,
  acceptsCreatePayload: (hasEquipos) => hasEquipos,
  acceptsUpdatePayload: (hasEquipos) => hasEquipos,
  acceptsItems: (equiposCount) => equiposCount > 0,
};

const asignacionStrategy: MovimientoStrategy = {
  acceptsRecipient: () => true,
  acceptsArticles: true,
  acceptsCreatePayload: (hasEquipos, hasArticulos) => hasEquipos || hasArticulos,
  acceptsUpdatePayload: (_hasEquipos, hasEquipoArray, hasArticulos) =>
    hasEquipoArray || hasArticulos,
  acceptsItems: (equiposCount, articulosCount) => equiposCount > 0 || articulosCount > 0,
};

// Los préstamos tienen su propio flujo y no son registros de este módulo.
const strategies = new Map<string, MovimientoStrategy>([
  ["ENTREGA", personalStrategy],
  ["DEVOLUCION", personalStrategy],
  ["ASIGNACION", asignacionStrategy],
]);

export function getMovimientoStrategy(tipo: string): MovimientoStrategy | undefined {
  return strategies.get(tipo);
}
