import { ConfirmDialogModal } from "@/app/components/modals/ConfirmDialog";
import { StateMessage } from "@/components/ui/StateMessage";
import {
  totalUnidadesEntrega,
  type ArticuloEntregaHistorialEntry,
} from "@/lib/articulo-entregas-history";

type ArticuloEntregaDeleteConfirmProps = {
  entrega: ArticuloEntregaHistorialEntry | null;
  error: string | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ArticuloEntregaDeleteConfirm({
  entrega,
  error,
  busy,
  onClose,
  onConfirm,
}: ArticuloEntregaDeleteConfirmProps) {
  return (
    <ConfirmDialogModal
      dialog={
        entrega
          ? {
              title: "¿Eliminar registro de entrega?",
              message: (
                <>
                  <p>
                    Elimina el registro de la entrega #{entrega.articuloEntregaPersonalId} y{" "}
                    <strong>devuelve al stock</strong> las cantidades entregadas.
                  </p>
                  <p className="mt-2 font-semibold">
                    Unidades que se reintegrarán: {totalUnidadesEntrega(entrega)}
                  </p>
                  <p className="mt-2 text-ui-aux">Acción reservada a administradores.</p>
                  {error ? (
                    <StateMessage kind="error" className="mt-3">
                      {error}
                    </StateMessage>
                  ) : null}
                </>
              ),
              confirmText: "Sí, Eliminar",
              cancelText: "Cancelar",
              tone: "danger",
              onConfirm,
            }
          : null
      }
      busy={busy}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
