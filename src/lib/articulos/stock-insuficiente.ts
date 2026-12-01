// Conserva la comparación utilizada por las operaciones de egreso.
export function stockInsuficiente(stockDisponible: number, cantidadSolicitada: number): boolean {
  return stockDisponible < cantidadSolicitada;
}
