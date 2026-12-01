import type { CatalogoSieInventarioSeccion } from "@/types/catalogo-sie";
import { formatCantidad } from "./formatCantidad";
import { NegativoSieBadge } from "./NegativoSieBadge";

const cellClass = "border-b border-military-border px-3 py-2 align-top";

export function InventarioSeccion({ s }: { s: CatalogoSieInventarioSeccion }) {
  return (
    <details
      open
      className="rounded-[var(--radius-sm)] border border-military-control-border bg-military-surface"
    >
      <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 px-3 py-2 text-ui-base font-semibold text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus">
        <span>{s.titulo}</span>
        <span className="tabular-nums">
          Subtotal {s.subtotal === null ? "sin dato" : formatCantidad(s.subtotal)}
        </span>
      </summary>
      <div className="max-w-full overflow-auto">
        <table className="w-full border-collapse text-left text-ui-base text-military-deep">
          <caption className="sr-only">Artículos de {s.titulo}</caption>
          <thead className="bg-military-subtle">
            <tr>
              <th scope="col" className={cellClass}>
                Artículo
              </th>
              <th scope="col" className={cellClass}>
                Presentación
              </th>
              <th scope="col" className={cellClass}>
                Detalle
              </th>
              <th scope="col" className={`${cellClass} text-right`}>
                Cantidad
              </th>
            </tr>
          </thead>
          <tbody>
            {s.items.map((i, index) => (
              <tr key={`${i.codigo}-${index}`} className="odd:bg-military-canvas">
                <th scope="row" className={`${cellClass} font-semibold tabular-nums`}>
                  {i.codigo}
                </th>
                <td className={cellClass}>{i.presentacion}</td>
                <td className={cellClass}>{i.detalle}</td>
                <td className={`${cellClass} text-right tabular-nums`}>
                  {i.cantidad < 0 ? <NegativoSieBadge /> : null} {formatCantidad(i.cantidad)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  );
}
