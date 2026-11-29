import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import type { PrestamoSubmitActionsProps } from "./PrestamoSubmitActionsProps";

export function PrestamoSubmitActions({
  saving,
  onSave,
  onSaveAndPrint,
}: PrestamoSubmitActionsProps) {
  return (
    <>
      <Button variant="secondary" disabled={saving} onClick={onSave}>
        Solo guardar
      </Button>
      <Button disabled={saving} onClick={onSaveAndPrint}>
        {saving ? <LoadingInline label="Guardando..." size="xs" tone="light" /> : "Guardar e imprimir"}
      </Button>
    </>
  );
}
