import { Info, Package, Plus, Printer } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { StateMessage } from "@/components/ui/StateMessage";
import type { Articulo, TipoArticulo } from "@/types/entities";
import type { MainView } from "@/types/views";
import { ArticuloConfigRow } from "./ArticuloConfigRow";
import { ARTICULO_TIPO_LABEL } from "./articuloTipoLabel";
import { printArticulosCatalog } from "./articulosPrintCatalog";
import { groupArticulosByTipo } from "./groupArticulosByTipo";

type ArticulosConfigViewProps = {
  articulos: Articulo[];
  editArticuloId: number | null;
  editArticuloNombre: string;
  editArticuloTipo: TipoArticulo;
  onEditArticuloIdChange: (id: number | null) => void;
  onEditArticuloNombreChange: (value: string) => void;
  onEditArticuloTipoChange: (value: TipoArticulo) => void;
  onUpdateArticulo: (articuloId: number) => void;
  onDeleteArticulo: (articuloId: number) => void;
  onSumarStock?: (articuloId: number) => void;
  onEntregarArticulo?: (articuloId: number) => void;
  onNavigateView: (view: MainView) => void;
  isAdmin: boolean;
  canWrite: boolean;
};

export function ArticulosConfigView(props: ArticulosConfigViewProps) {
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
        <div className="mt-4 space-y-6">
          {props.articulos.length === 0 ? (
            <StateMessage>Todavía no hay artículos registrados en el sistema.</StateMessage>
          ) : null}
          {groupArticulosByTipo(props.articulos).map(({ tipo, articulos }) => (
            <div key={tipo}>
              <h3 className="mb-2 flex flex-wrap items-center justify-between gap-2 text-ui-h4 font-semibold text-military-deep">
                {ARTICULO_TIPO_LABEL[tipo]}
                <Badge>
                  {`${articulos.length} ${articulos.length === 1 ? "artículo" : "artículos"}`}
                </Badge>
              </h3>
              <div className="space-y-2">
                {articulos.map((articulo) => (
                  <ArticuloConfigRow key={articulo.articuloId} {...props} articulo={articulo} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </article>
    </section>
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
        <Button variant="secondary" onClick={() => printArticulosCatalog(props.articulos)}>
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          Imprimir catálogo
        </Button>
        {props.canWrite ? (
          <Button
            variant="secondary"
            onClick={() => props.onNavigateView("articulo_stock_ingreso")}
          >
            <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
            Ingreso de stock
          </Button>
        ) : null}
        {props.isAdmin ? (
          <Button onClick={() => props.onNavigateView("articulo_nuevo")}>Nuevo artículo</Button>
        ) : null}
      </div>
    </header>
  );
}
