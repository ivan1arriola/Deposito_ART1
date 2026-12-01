import { ConfirmDialogModal } from "@/app/components/modals/ConfirmDialog";
import { StateMessage } from "@/components/ui/StateMessage";

type ArticuloEntregaDeleteConfirmProps = {
  entregaId: string | null;
  error: string | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (entregaId: string) => void;
};

export function ArticuloEntregaDeleteConfirm({
  entregaId,
  error,
  busy,
  onClose,
  onConfirm,
}: ArticuloEntregaDeleteConfirmProps) {
  const confirm = () => {
    if (entregaId) onConfirm(entregaId);
  };
  return (
    <ConfirmDialogModal
      dialog={
        entregaId
          ? {
              title: "¿Eliminar registro de entrega?",
              message: (
                <>
                  <p>
                    Esta acción eliminará el registro de forma permanente, descontará la entrega y{" "}
                    <strong>reabastecerá el stock</strong> de los artículos involucrados
                    inmediatamente.
                  </p>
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
              onConfirm: confirm,
            }
          : null
      }
      busy={busy}
      onClose={onClose}
      onConfirm={confirm}
    />
  );
}
