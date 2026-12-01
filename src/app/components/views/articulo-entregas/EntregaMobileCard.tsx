import { Card } from "@/components/ui/Card";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import { totalUnidadesEntrega } from "@/lib/articulo-entregas-history";
import { EntregaActions } from "./EntregaActions";
import type { EntregaRowProps } from "./EntregaRowProps";

export function EntregaMobileCard(props: EntregaRowProps) {
  const { entrega } = props;
  return (
    <li>
      <Card padding="sm" className="space-y-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h4 className="text-ui-base font-semibold text-military-deep">
            Entrega #{entrega.articuloEntregaPersonalId}
          </h4>
          <time dateTime={entrega.fecha} className="text-ui-aux text-military-muted">
            {formatDateOnlyForDisplay(entrega.fecha)}
          </time>
        </div>
        <p className="text-ui-base text-military-deep">{entrega.personalLabel}</p>
        <p className="flex flex-wrap gap-x-4 text-ui-aux text-military-muted">
          <span>{entrega.equipos.length} artículos distintos</span>
          <span>{totalUnidadesEntrega(entrega)} unidades</span>
        </p>
        <EntregaActions {...props} />
      </Card>
    </li>
  );
}
