import { OperationalTable } from "@/components/ui/OperationalTable";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import {
  totalUnidadesEntrega,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";
import { EntregaActions } from "./EntregaActions";
import type { EntregaRowProps } from "./EntregaRowProps";

const th = "px-3 py-2 text-ui-aux font-semibold text-military-muted";
const td = "px-3 py-2 align-top";
const wide = "hidden xl:table-cell";

export function EntregaDesktopTable({
  entregas,
  ...actions
}: Omit<EntregaRowProps, "entrega"> & { entregas: ArticuloEntregaHistorialEntry[] }) {
  return (
    <OperationalTable label="Entregas a personal">
      <thead className="bg-military-subtle">
        <tr>
          <th scope="col" className={th}>
            Entrega
          </th>
          <th scope="col" className={th}>
            Fecha
          </th>
          <th scope="col" className={th}>
            Beneficiario
          </th>
          <th scope="col" className={`${th} ${wide}`}>
            Ordenante
          </th>
          <th scope="col" className={`${th} ${wide}`}>
            Artículos distintos
          </th>
          <th scope="col" className={th}>
            Unidades
          </th>
          <th scope="col" className={`${th} ${wide}`}>
            Observaciones
          </th>
          <th scope="col" className={th}>
            Acciones
          </th>
        </tr>
      </thead>
      <tbody>
        {entregas.map((entrega) => (
          <tr key={entrega.articuloEntregaPersonalId} className="border-t border-military-border">
            <th scope="row" className={`${td} font-semibold`}>
              #{entrega.articuloEntregaPersonalId}
            </th>
            <td className={td}>{formatDateOnlyForDisplay(entrega.fecha)}</td>
            <td className={td}>{entrega.personalLabel}</td>
            <td className={`${td} ${wide}`}>{entrega.ordenanteLabel}</td>
            <td className={`${td} ${wide}`}>{entrega.equipos.length}</td>
            <td className={td}>{totalUnidadesEntrega(entrega)}</td>
            <td className={`${td} ${wide} max-w-[16rem] break-words`}>
              {entrega.comentario?.trim() || "Sin observaciones"}
            </td>
            <td className={td}>
              <EntregaActions entrega={entrega} {...actions} />
            </td>
          </tr>
        ))}
      </tbody>
    </OperationalTable>
  );
}
