import { Card } from "@/components/ui/Card";
import type { summarizeArticuloEntregas } from "@/lib/articulo-entregas-history";

type EntregaHistorySummaryProps = {
  metrics: ReturnType<typeof summarizeArticuloEntregas>;
  totalEntregas: number;
};

export function EntregaHistorySummary({ metrics, totalEntregas }: EntregaHistorySummaryProps) {
  const items = [
    ["Entregas", metrics.entregas],
    ["Unidades entregadas", metrics.unidades],
    ["Personas", metrics.personas],
  ] as const;
  return (
    <Card padding="sm">
      <section aria-labelledby="entregas-resumen-titulo">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 id="entregas-resumen-titulo" className="text-ui-h4 font-semibold text-military-deep">
            Resumen de resultados
          </h3>
          <p className="text-ui-aux text-military-muted">
            {metrics.entregas} de {totalEntregas} entregas
          </p>
        </div>
        <dl className="mt-2 grid grid-cols-3 gap-3">
          {items.map(([label, value]) => (
            <div key={label} className="min-w-0">
              <dt className="text-ui-aux text-military-muted">{label}</dt>
              <dd className="text-ui-h4 font-semibold text-military-deep">{value}</dd>
            </div>
          ))}
        </dl>
      </section>
    </Card>
  );
}
