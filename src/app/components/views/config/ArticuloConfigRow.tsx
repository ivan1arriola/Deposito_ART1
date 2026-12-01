import { ClipboardList, Package, Plus } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { Articulo, TipoArticulo } from "@/types/entities";
import type { MainView } from "@/types/views";
import { ARTICULO_TIPO_LABEL } from "./articuloTipoLabel";
import { CatalogConfigRow } from "./CatalogConfigRow";

type ArticuloConfigRowProps = {
  articulo: Articulo;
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

export function ArticuloConfigRow(props: ArticuloConfigRowProps) {
  const { articulo, isAdmin } = props;
  const startEdit = () => {
    props.onEditArticuloIdChange(articulo.articuloId);
    props.onEditArticuloNombreChange(articulo.nombre);
    props.onEditArticuloTipoChange(articulo.tipo);
  };
  const cancelEdit = () => {
    props.onEditArticuloIdChange(null);
    props.onEditArticuloNombreChange("");
    props.onEditArticuloTipoChange("OFICINA");
  };

  return (
    <CatalogConfigRow
      editing={isAdmin && props.editArticuloId === articulo.articuloId}
      editor={<ArticuloEditFields {...props} />}
      actions={
        isAdmin
          ? { onEdit: startEdit, onDelete: () => props.onDeleteArticulo(articulo.articuloId) }
          : undefined
      }
      onSave={() => props.onUpdateArticulo(articulo.articuloId)}
      onCancel={cancelEdit}
    >
      <div className="flex flex-wrap items-center gap-2">
        <Package className="h-4 w-4 shrink-0 text-military-muted" aria-hidden="true" />
        <span className="min-w-0 break-words text-ui-base font-semibold text-military-deep">
          {articulo.nombre}
        </span>
        <Badge variant={articulo.stockActual > 0 ? "success" : "error"}>
          {`Stock: ${articulo.stockActual}`}
        </Badge>
        {props.canWrite ? <ArticuloStockActions {...props} /> : null}
      </div>
    </CatalogConfigRow>
  );
}

function ArticuloEditFields(props: ArticuloConfigRowProps) {
  return (
    <div className="grid min-w-0 grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_180px]">
      <Input
        aria-label="Nombre del artículo"
        value={props.editArticuloNombre}
        onChange={(event) => props.onEditArticuloNombreChange(event.target.value)}
      />
      <Select
        aria-label="Tipo de artículo"
        value={props.editArticuloTipo}
        onChange={(event) => props.onEditArticuloTipoChange(event.target.value as TipoArticulo)}
      >
        {Object.entries(ARTICULO_TIPO_LABEL).map(([tipo, label]) => (
          <option key={tipo} value={tipo}>
            {label}
          </option>
        ))}
      </Select>
    </div>
  );
}

function ArticuloStockActions(props: ArticuloConfigRowProps) {
  const { articuloId } = props.articulo;

  return (
    <>
      <Button
        variant="secondary"
        title="Sumar stock para este artículo"
        onClick={() => {
          if (props.onSumarStock) {
            props.onSumarStock(articuloId);
          } else {
            props.onNavigateView("articulo_stock_ingreso");
          }
        }}
      >
        <Plus className="h-4 w-4 shrink-0" aria-hidden="true" />
        Sumar
      </Button>
      <Button
        variant="secondary"
        title="Entregar este artículo a un subalterno"
        onClick={() => {
          if (props.onEntregarArticulo) {
            props.onEntregarArticulo(articuloId);
          } else {
            props.onNavigateView("articulo_entrega_personal");
          }
        }}
      >
        <ClipboardList className="h-4 w-4 shrink-0" aria-hidden="true" />
        Entregar
      </Button>
    </>
  );
}
