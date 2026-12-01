import { ClipboardList, Plus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import type { Articulo } from "@/types/entities";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";

type ArticuloStockActionsProps = Pick<
  ArticuloEditingProps,
  "canWrite" | "onSumarStock" | "onEntregarArticulo" | "onNavigateView"
> & { articulo: Articulo };

export function ArticuloStockActions(props: ArticuloStockActionsProps) {
  const { articuloId, nombre } = props.articulo;
  if (!props.canWrite) return null;

  return (
    <>
      <Button
        aria-label={`Entregar ${nombre}`}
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
      <Button
        variant="secondary"
        aria-label={`Sumar stock a ${nombre}`}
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
    </>
  );
}
