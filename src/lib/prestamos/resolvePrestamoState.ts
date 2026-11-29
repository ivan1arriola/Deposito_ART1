import type { PrestamoState } from "./PrestamoState";

export function resolvePrestamoState<T>(activo: T | null, historial: unknown): PrestamoState<T> {
  if (historial) {
    return {
      kind: "DEVUELTO",
      estado: "DEVUELTO",
      errorDevolucion: "El préstamo ya fue devuelto.",
    };
  }
  if (activo) {
    return { kind: "ACTIVO", estado: "PENDIENTE", activo };
  }
  return {
    kind: "SIN_ACTIVO",
    estado: "PENDIENTE",
    errorDevolucion: "El préstamo no tiene estado activo.",
  };
}
