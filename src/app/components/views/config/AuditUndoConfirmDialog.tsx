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
                "Esto revertirá el estado de la base de datos al que tenía antes de esta acción. Los cambios posteriores sobre los mismos registros podrían perderse.",
              confirmText: "Deshacer cambio",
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
