const formatter = new Intl.NumberFormat("es-UY", {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatCantidad(value: number): string {
  return formatter.format(value);
}
