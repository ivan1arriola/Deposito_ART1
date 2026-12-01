import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/StateMessage";
import type { MovimientoRecintoViewRow } from "@/types/views";

function countLabel(n: number, singular: string, plural: string) {
  return n > 0 ? `${n} ${n === 1 ? singular : plural}` : null;
}

export function RecentAssignments({
  rows,
  onViewAll,
}: {
  rows: MovimientoRecintoViewRow[];
  onViewAll: () => void;
}) {
  return (
    <section className="rounded-[var(--radius-sm)] border border-military-border bg-military-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <h2 className="text-ui-h4 font-semibold text-military-deep">Asignaciones recientes</h2>
        <Button variant="secondary" onClick={onViewAll} className="shrink-0 whitespace-nowrap">
          Ver todas
        </Button>
      </div>
      {rows.length === 0 ? (
        <StateMessage className="mt-3">
          No hay asignaciones registradas hasta el momento.
        </StateMessage>
      ) : (
        <ul className="mt-2 divide-y divide-military-border">
          {rows.map((row) => {
            const counts = [
              countLabel(row.equipos.length, "equipo", "equipos"),
              countLabel(row.articulos?.length ?? 0, "artículo", "artículos"),
            ].filter(Boolean);
            return (
              <li key={row.movimientoId} className="py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-ui-base font-semibold text-military-deep">{row.nombre}</p>
                  <Badge size="sm">{row.clase === "EXTERNO" ? "Externo" : "Interno"}</Badge>
                  {row.anulado ? (
                    <Badge size="sm" variant="error">
                      Anulada
                    </Badge>
                  ) : null}
                </div>
                <p className="text-ui-aux text-military-muted">{row.fecha}</p>
                {counts.length ? (
                  <p className="text-ui-base text-military-muted">{counts.join(" y ")}</p>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
