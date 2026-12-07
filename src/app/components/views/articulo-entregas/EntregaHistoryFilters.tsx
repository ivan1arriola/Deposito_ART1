import { Search } from "lucide-react";

import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import { describeDateRange } from "@/lib/articulo-entregas-history";

type EntregaHistoryFiltersProps = {
  searchTerm: string;
  startDate: string;
  endDate: string;
  onSearchTermChange: (value: string) => void;
  onStartDateChange: (value: string) => void;
  onEndDateChange: (value: string) => void;
};

export function EntregaHistoryFilters(props: EntregaHistoryFiltersProps) {
  return (
    <Card padding="sm" className="space-y-3">
      <div>
        <label htmlFor="entregas-buscar" className="text-ui-base font-semibold text-military-deep">
          Buscar entregas
        </label>
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-military-muted"
            aria-hidden="true"
          />
          <Input
            id="entregas-buscar"
            type="search"
            className="pl-10"
            placeholder="Destinatario, ordenante, cédula, artículo o comentario"
            value={props.searchTerm}
            onChange={(event) => props.onSearchTermChange(event.target.value)}
          />
        </div>
      </div>
      <details className="rounded-[var(--radius-sm)] border border-military-border">
        <summary className="flex min-h-11 cursor-pointer flex-wrap items-center justify-between gap-2 px-3 py-2 text-ui-base font-semibold text-military-deep focus-visible:outline-2 focus-visible:outline-military-focus">
          <span>Filtrar por fecha</span>
          <span className="font-normal text-military-muted">
            {describeDateRange(props.startDate, props.endDate, formatDateOnlyForDisplay)}
          </span>
        </summary>
        <div className="grid grid-cols-1 gap-3 border-t border-military-border p-3 sm:grid-cols-2">
          <div>
            <label htmlFor="entregas-desde" className="text-ui-base text-military-deep">
              Desde
            </label>
            <Input
              id="entregas-desde"
              type="date"
              value={props.startDate}
              max={props.endDate || undefined}
              onChange={(event) => props.onStartDateChange(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="entregas-hasta" className="text-ui-base text-military-deep">
              Hasta
            </label>
            <Input
              id="entregas-hasta"
              type="date"
              value={props.endDate}
              min={props.startDate || undefined}
              onChange={(event) => props.onEndDateChange(event.target.value)}
            />
          </div>
        </div>
      </details>
    </Card>
  );
}
