"use client";

import { DateTextInput } from "@/app/components/shared/DateTextInput";
import { Button } from "@/components/ui/Button";
import { DialogTitle } from "@/components/ui/Dialog";
import { FormField } from "@/components/ui/FormField";
import { fieldControlClass } from "@/components/ui/field-control.styles";
import { formatDateOnlyForDisplay, getTodayDateInput } from "@/lib/date-helpers";
import { OperationalDialog } from "./OperationalDialog";
import type { PrestamoReturnDialogProps } from "./PrestamoReturnDialogProps";

export function PrestamoReturnDialog({
  reciboNumero,
  destinatarioEtiqueta,
  fechaPrestamo,
  fechaDevolucion,
  actuanteLabel,
  maxDate,
  saving,
  onDateChange,
  onClose,
  onSubmit,
}: PrestamoReturnDialogProps) {
  return (
    <OperationalDialog
      description={`${reciboNumero} | ${destinatarioEtiqueta}`}
      onClose={onClose}
      busy={saving}
    >
      <div className="space-y-4">
        <header>
          <DialogTitle className="text-xl font-semibold">Confirmar devolución</DialogTitle>
          <p className="mt-1 text-sm text-military-deep">
            {reciboNumero} | {destinatarioEtiqueta}
          </p>
        </header>
        <div className="space-y-3 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-3">
          <p className="text-sm text-military-deep">
            Fecha préstamo: {formatDateOnlyForDisplay(fechaPrestamo)}
          </p>
          {actuanteLabel !== undefined ? (
            <p className="text-sm text-military-deep">Por orden de: {actuanteLabel}</p>
          ) : null}
          <FormField label="Fecha devolución">
            <DateTextInput
              value={fechaDevolucion}
              disabled={saving}
              onChange={onDateChange}
              ariaLabel={`Fecha de devolución. Maximo ${maxDate}`}
              className={fieldControlClass}
            />
          </FormField>
          <Button
            variant="secondary"
            onClick={() => onDateChange(getTodayDateInput())}
            disabled={saving}
          >
            Hoy
          </Button>
        </div>
        <footer className="flex flex-wrap justify-end gap-2 border-t border-military-border pt-3">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={saving}>
            {saving ? "Guardando..." : "Confirmar devolución"}
          </Button>
        </footer>
      </div>
    </OperationalDialog>
  );
}
