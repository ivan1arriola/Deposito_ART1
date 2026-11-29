import { Button } from "@/components/ui/Button";
import { DialogTitle } from "@/components/ui/Dialog";
import type { OperationalDialogHeaderProps } from "./OperationalDialogHeaderProps";

export function OperationalDialogHeader({
  title,
  children,
  onClose,
  busy = false,
}: OperationalDialogHeaderProps) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div>
        <DialogTitle className="text-xl font-semibold text-military-deep">{title}</DialogTitle>
        {children}
      </div>
      <Button variant="secondary" onClick={onClose} disabled={busy}>
        Cerrar
      </Button>
    </div>
  );
}
