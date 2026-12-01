import type { Articulo } from "@/types/entities";
import { ArticuloAdminActions } from "./ArticuloAdminActions";
import { ArticuloEditor } from "./ArticuloEditor";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";
import { ArticuloStockActions } from "./ArticuloStockActions";
import { ArticuloStockValue } from "./ArticuloStockValue";

type ArticuloConfigRowProps = ArticuloEditingProps & { articulo: Articulo };

/** Tarjeta compacta para móvil; en escritorio se usa ArticulosTable. */
export function ArticuloConfigRow(props: ArticuloConfigRowProps) {
  const { articulo } = props;
  const editing = props.isAdmin && props.editArticuloId === articulo.articuloId;

  return (
    <li className="min-w-0 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle p-3">
      {editing ? (
        <ArticuloEditor {...props} articuloId={articulo.articuloId} />
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-start justify-between gap-3">
            <p className="min-w-0 break-words text-ui-base font-semibold text-military-deep">
              {articulo.nombre}
            </p>
            <div className="shrink-0 text-right">
              <p className="text-ui-aux text-military-muted">Stock disponible</p>
              <ArticuloStockValue articulo={articulo} />
            </div>
          </div>
          {props.canWrite || props.isAdmin ? (
            <div className="flex items-center gap-2">
              <ArticuloStockActions {...props} />
              <div className="ml-auto">
                <ArticuloAdminActions {...props} />
              </div>
            </div>
          ) : null}
        </div>
      )}
    </li>
  );
}
