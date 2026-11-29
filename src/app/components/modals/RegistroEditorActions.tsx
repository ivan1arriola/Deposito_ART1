import { Button } from "@/components/ui/Button";
import type { RegistroEditorActionsProps } from "./RegistroEditorActionsProps";

export function RegistroEditorActions({
  saving,
  isRectificacion,
  canPrintReceipt,
  onAddItem,
  onSubmit,
  onSubmitAndPrint,
}: RegistroEditorActionsProps) {
  const submitLabel = isRectificacion ? "Guardar rectificación" : "Guardar movimiento";
  const savingLabel = isRectificacion ? "Guardando rectificación..." : "Guardando movimiento...";

  return (
    <div className="mt-3 flex flex-wrap justify-between gap-2">
      <Button variant="secondary" onClick={onAddItem} disabled={saving}>
        <span aria-hidden="true">+</span> Equipo
      </Button>
      <div className="flex flex-wrap gap-2">
        {canPrintReceipt ? (
          <Button variant="secondary" onClick={onSubmitAndPrint} disabled={saving}>
            {saving ? "Preparando..." : "Guardar e imprimir recibo"}
          </Button>
        ) : null}
        <Button onClick={onSubmit} disabled={saving}>
          {saving ? savingLabel : submitLabel}
        </Button>
      </div>
    </div>
  );
}
