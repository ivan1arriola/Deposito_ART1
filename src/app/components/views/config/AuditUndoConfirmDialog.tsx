import { ConfirmDialogModal } from "../../modals/ConfirmDialog";

type AuditUndoConfirmDialogProps = {
  auditoriaId: string | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: (auditoriaId: string) => void;
};

export function AuditUndoConfirmDialog({
  auditoriaId,
  busy,
  onClose,
  onConfirm,
}: AuditUndoConfirmDialogProps) {
  const confirm = () => {
    if (auditoriaId) onConfirm(auditoriaId);
  };
  return (
    <ConfirmDialogModal
      dialog={
        auditoriaId
          ? {
              title: `Deshacer acción #${auditoriaId}`,
              message:
                "Esto revertirá la acción seleccionada. Los cambios posteriores sobre los mismos registros podrían perderse.",
              confirmText: "Deshacer cambio",
              cancelText: "Cancelar",
              tone: "danger",
              warning:
                "Se restaurará el estado anterior del registro y quedará constancia de esta reversión en la auditoría.",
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
