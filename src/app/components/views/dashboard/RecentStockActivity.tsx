import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import { StateMessage } from "@/components/ui/StateMessage";
import type { StockHistorialEntry } from "@/types/views/StockHistorialEntry";
import { movementTypeLabel } from "./movementTypeLabel";

export function RecentStockActivity({
  entries,
  onViewAll,
}: {
  entries: StockHistorialEntry[];
  onViewAll: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-sm)] border border-military-border bg-military-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-ui-h4 font-semibold text-military-deep">Actividad reciente de stock</h2>
        <button
          type="button"
          onClick={onViewAll}
          className="min-h-11 rounded-[var(--radius-sm)] px-2 text-ui-base font-semibold text-military-action underline-offset-2 hover:underline focus-visible:outline-2 focus-visible:outline-military-focus"
        >
          Ver historial
        </button>
      </div>
      {entries.length === 0 ? (
        <StateMessage className="mt-3">
          No hay movimientos recientes registrados en el historial de stock.
        </StateMessage>
      ) : (
        <ul className="mt-2 divide-y divide-military-border">
          {entries.map((entry) => (
            <li key={entry.id} className="flex items-center justify-between gap-3 py-3">
              <div className="min-w-0">
                <p className="text-ui-base font-semibold text-military-deep">
                  {movementTypeLabel(entry.tipo)}
                </p>
                <p className="text-ui-base text-military-muted">
                  {entry.persona ?? "Sin destinatario"}
                </p>
                <p className="text-ui-aux text-military-muted">
                  {formatDateOnlyForDisplay(entry.fecha)}
                </p>
              </div>
              <span className="text-ui-base font-semibold whitespace-nowrap tabular-nums text-military-deep">
                {entry.totalUnidades} u.
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
