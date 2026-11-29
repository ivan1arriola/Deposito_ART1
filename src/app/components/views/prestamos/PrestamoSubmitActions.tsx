import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import type { PrestamoSubmitActionsProps } from "./PrestamoSubmitActionsProps";

export function PrestamoSubmitActions({
  saving,
  onSave,
  onSaveAndPrint,
}: PrestamoSubmitActionsProps) {
  const label = saving ? <LoadingInline label="Guardando..." size="xs" tone="light" /> : null;

  return (
    <>
      <Button variant="secondary" disabled={saving} onClick={onSave}>
        Solo guardar
      </Button>
      <Button disabled={saving} onClick={onSaveAndPrint}>
        {label ?? "Guardar e imprimir"}
      </Button>
    </>
  );
}
