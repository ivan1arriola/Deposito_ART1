import { Printer, Trash2 } from "lucide-react";

import { OperationalDialog } from "@/app/components/modals/OperationalDialog";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { DialogTitle } from "@/components/ui/Dialog";
import { OperationalTable } from "@/components/ui/OperationalTable";
import { formatUruguayanCi } from "@/lib/ci";
import { formatDateOnlyForDisplay } from "@/lib/date-helpers";
import {
  totalUnidadesEntrega,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";

type EntregaDetailDialogProps = {
  entrega: ArticuloEntregaHistorialEntry;
  isAdmin: boolean;
  busy: boolean;
  onClose: () => void;
  onPrint: (entrega: ArticuloEntregaHistorialEntry) => void;
  onDelete: (entrega: ArticuloEntregaHistorialEntry) => void;
};

const th = "px-3 py-2 text-ui-aux font-semibold text-military-muted";
const td = "px-3 py-2";

export function EntregaDetailDialog({
  entrega,
  isAdmin,
  busy,
  onClose,
  onPrint,
  onDelete,
}: EntregaDetailDialogProps) {
  const people = [
    { role: "Recibe", name: entrega.personalLabel, ci: entrega.personalCi },
    { role: "Autoriza", name: entrega.ordenanteLabel, ci: entrega.ordenanteCi },
    { role: "Registra", name: entrega.usuarioEntregaLabel, ci: null },
  ];
  return (
    <OperationalDialog
      size="lg"
      description="Detalle de la entrega de artículos al personal"
      busy={busy}
      onClose={onClose}
    >
      <header className="mb-4 space-y-1 border-b border-military-border pb-3">
        <Badge>Entrega #{entrega.articuloEntregaPersonalId}</Badge>
        <DialogTitle className="text-ui-h4 font-semibold text-military-deep">
          Constancia Detallada de Entrega
        </DialogTitle>
        <p className="text-ui-aux text-military-muted">
          Fecha de entrega: {formatDateOnlyForDisplay(entrega.fecha)}
        </p>
      </header>

      <dl className="mb-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        {people.map(({ role, name, ci }) => (
          <div key={role} className="min-w-0 rounded-[var(--radius-sm)] bg-military-subtle p-3">
            <dt className="text-ui-aux text-military-muted">{role}</dt>
            <dd className="font-semibold text-military-deep">{name}</dd>
            {ci ? (
              <dd className="text-ui-aux text-military-muted">C.I. {formatUruguayanCi(ci)}</dd>
            ) : null}
          </div>
        ))}
      </dl>

      <OperationalTable label="Artículos entregados">
        <thead className="bg-military-subtle">
          <tr>
            <th scope="col" className={th}>
              Artículo
            </th>
            <th scope="col" className={th}>
              Tipo
            </th>
            <th scope="col" className={`${th} text-right`}>
              Cantidad
            </th>
          </tr>
        </thead>
        <tbody>
          {entrega.equipos.map((equipo) => (
            <tr key={equipo.articuloId} className="border-t border-military-border">
              <th scope="row" className={`${td} font-semibold`}>
                {equipo.nombre}
              </th>
              <td className={td}>{equipo.tipo}</td>
              <td className={`${td} text-right`}>{equipo.cantidad}</td>
            </tr>
          ))}
        </tbody>
        <tfoot>
          <tr className="border-t border-military-border font-semibold">
            <th scope="row" colSpan={2} className={td}>
              Total de unidades
            </th>
            <td className={`${td} text-right`}>{totalUnidadesEntrega(entrega)}</td>
          </tr>
        </tfoot>
      </OperationalTable>

      {entrega.comentario ? (
        <section className="mt-4 rounded-[var(--radius-sm)] border border-military-border p-3">
          <h4 className="text-ui-base font-semibold text-military-deep">Observaciones</h4>
          <p className="mt-1 break-words text-military-deep">{entrega.comentario}</p>
        </section>
      ) : null}

      <div className="mt-4 flex flex-wrap justify-end gap-2 border-t border-military-border pt-3">
        {isAdmin ? (
          <Button variant="danger" className="mr-auto" onClick={() => onDelete(entrega)}>
            <Trash2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            Eliminar
          </Button>
        ) : null}
        <Button variant="secondary" onClick={() => onPrint(entrega)}>
          <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
          Imprimir constancia
        </Button>
        <Button onClick={onClose}>Cerrar</Button>
      </div>
    </OperationalDialog>
  );
}
