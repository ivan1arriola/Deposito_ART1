import type { Articulo } from "@/types/entities";

export function ArticuloStockValue({ articulo }: { articulo: Articulo }) {
  const empty = articulo.stockActual <= 0;
  return (
    <span className="inline-flex items-baseline gap-2">
      <span
        className={`text-ui-h4 font-semibold tabular-nums ${empty ? "text-status-error" : "text-military-deep"}`}
      >
        {articulo.stockActual}
      </span>
      {empty ? (
        <span className="text-ui-aux font-semibold text-status-error">Sin stock</span>
      ) : null}
    </span>
  );
}
