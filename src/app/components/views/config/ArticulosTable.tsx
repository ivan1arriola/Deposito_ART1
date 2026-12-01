import { OperationalTable } from "@/components/ui/OperationalTable";
import type { Articulo } from "@/types/entities";
import { ArticuloAdminActions } from "./ArticuloAdminActions";
import { ArticuloEditor } from "./ArticuloEditor";
import type { ArticuloEditingProps } from "./ArticuloEditingProps";
import { ArticuloStockActions } from "./ArticuloStockActions";
import { ArticuloStockValue } from "./ArticuloStockValue";

type ArticulosTableProps = ArticuloEditingProps & { label: string; articulos: Articulo[] };

/** Tabla operativa para escritorio (>= 768 px); en móvil se usan tarjetas. */
export function ArticulosTable({ label, articulos, ...props }: ArticulosTableProps) {
  const hasActions = props.canWrite || props.isAdmin;
  return (
    <OperationalTable label={label} className="hidden md:block">
      <thead className="border-b border-military-border bg-military-nav text-ui-aux font-semibold text-military-on-action">
        <tr>
          <th scope="col" className="py-2.5 pl-4 pr-2">
            Artículo
          </th>
          <th scope="col" className="px-3 py-2.5 text-right">
            Stock
          </th>
          <th scope="col" className={hasActions ? "py-2.5 pl-3 pr-4" : "sr-only"}>
            Operaciones
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-military-border">
        {articulos.map((articulo) => {
          const editing = props.isAdmin && props.editArticuloId === articulo.articuloId;
          return (
            <tr key={articulo.articuloId} className="even:bg-military-subtle">
              {editing ? (
                <td colSpan={3} className="p-3">
                  <ArticuloEditor {...props} articuloId={articulo.articuloId} />
                </td>
              ) : (
                <>
                  <th scope="row" className="break-words py-2 pl-4 pr-2 text-left font-semibold">
                    {articulo.nombre}
                  </th>
                  <td className="px-3 py-2 text-right">
                    <ArticuloStockValue articulo={articulo} />
                  </td>
                  <td className="py-2 pl-3 pr-4">
                    <div className="flex items-center justify-end gap-2">
                      <ArticuloStockActions {...props} articulo={articulo} />
                      <ArticuloAdminActions {...props} articulo={articulo} />
                    </div>
                  </td>
                </>
              )}
            </tr>
          );
        })}
      </tbody>
    </OperationalTable>
  );
}
