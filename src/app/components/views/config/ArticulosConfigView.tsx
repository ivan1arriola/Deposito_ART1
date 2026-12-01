import { Info, Package, Plus, Printer } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { StateMessage } from "@/components/ui/StateMessage";
import type { Articulo } from "@/types/entities";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";
import { ArticuloConfigRow } from "./ArticuloConfigRow";
import { ArticulosTable } from "./ArticulosTable";
import { ARTICULO_TIPO_LABEL } from "./articuloTipoLabel";
import { printArticulosCatalog } from "./articulosPrintCatalog";
import { useArticuloCatalogFilters } from "./useArticuloCatalogFilters";

type ArticulosConfigViewProps = ArticuloEditingProps & { articulos: Articulo[] };

export function ArticulosConfigView(props: ArticulosConfigViewProps) {
  const filters = useArticuloCatalogFilters(props.articulos);
  const total = props.articulos.length;

  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ArticulosHeader {...props} />
        {!props.isAdmin ? (
          <p className="mt-3 flex items-center gap-2 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle px-3 py-2 text-ui-base text-military-deep">
            <Info className="h-4 w-4 shrink-0" aria-hidden="true" />
            Modo solo lectura: solo el administrador puede crear, editar o eliminar artículos.
          </p>
        ) : null}
        {total === 0 ? (
          <StateMessage className="mt-4">
            Todavía no hay artículos registrados en el sistema.
          </StateMessage>
        ) : (
          <>
            <ArticulosToolbar filters={filters} total={total} />
            <div className="mt-4 space-y-6">
              {filters.visibleCount === 0 ? (
                <StateMessage>
                  <span className="flex flex-wrap items-center gap-3">
                    No hay artículos que coincidan con la búsqueda.
                    <Button variant="secondary" onClick={filters.clear}>
                      Limpiar filtros
                    </Button>
                  </span>
                </StateMessage>
              ) : null}
              {filters.groups.map(({ tipo, articulos }) => (
                <div key={tipo}>
                  <h3 className="mb-2 flex flex-wrap items-center justify-between gap-2 text-ui-h4 font-semibold text-military-deep">
                    {ARTICULO_TIPO_LABEL[tipo]}
                    <Badge>
                      {`${articulos.length} ${articulos.length === 1 ? "artículo" : "artículos"}`}
                    </Badge>
                  </h3>
                  <ul className="space-y-2 md:hidden">
                    {articulos.map((articulo) => (
                      <ArticuloConfigRow key={articulo.articuloId} {...props} articulo={articulo} />
                    ))}
                  </ul>
                  <ArticulosTable
                    {...props}
                    label={`Artículos de ${ARTICULO_TIPO_LABEL[tipo]}`}
                    articulos={articulos}
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </article>
    </section>
  );
}

function ArticulosToolbar(props: {
  filters: ReturnType<typeof useArticuloCatalogFilters>;
  total: number;
}) {
  const { filters, total } = props;
  const options = [["TODOS", "Todos"], ...Object.entries(ARTICULO_TIPO_LABEL)] as const;

  return (
    <div className="mt-4 flex flex-col gap-3 md:flex-row md:items-center">
      <Input
        type="search"
        aria-label="Buscar artículo"
        placeholder="Buscar artículo"
        value={filters.query}
        onChange={(event) => filters.setQuery(event.target.value)}
        className="md:max-w-sm"
      />
      <div role="group" aria-label="Filtrar por tipo" className="flex flex-wrap gap-2">
        {options.map(([value, label]) => (
          <Button
            key={value}
            variant={filters.tipo === value ? "primary" : "secondary"}
            aria-pressed={filters.tipo === value}
            onClick={() => filters.setTipo(value as typeof filters.tipo)}
          >
            {label}
          </Button>
        ))}
      </div>
      <p role="status" className="text-ui-aux text-military-muted md:ml-auto">
        {`${filters.visibleCount} de ${total} artículos`}
      </p>
    </div>
  );
}

function ArticulosHeader(props: ArticulosConfigViewProps) {
  return (
    <header className="flex flex-col gap-3 border-b border-military-border pb-4 sm:flex-row sm:items-start sm:justify-between">
      <div className="min-w-0">
        <h2 className="flex items-center gap-2 text-ui-h4 font-semibold text-military-deep">
          <Package className="h-5 w-5 shrink-0" aria-hidden="true" />
          Catálogo de Artículos
        </h2>
        <p className="mt-1 text-ui-aux text-military-muted">
          Inventario auxiliar de oficina, limpieza y consumibles de la Unidad militar.
        </p>
      </div>
      <div className="flex flex-wrap gap-2">
        {props.isAdmin ? (
          <Button onClick={() => props.onNavigateView("articulo_nuevo")}>Nuevo artículo</Button>
        ) : null}
        {props.canWrite ? (
          <Button
            variant="secondary"
            onClick={() => props.onNavigateView("articulo_stock_ingreso")}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Ingreso de stock
          </Button>
        ) : null}
        <Button
          variant="secondary"
          aria-label="Imprimir catálogo"
          title="Imprimir catálogo"
          onClick={() => printArticulosCatalog(props.articulos)}
        >
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span className="hidden sm:inline">Imprimir</span>
        </Button>
      </div>
    </header>
  );
}
