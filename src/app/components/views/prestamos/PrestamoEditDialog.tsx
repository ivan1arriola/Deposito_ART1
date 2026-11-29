import { OperationalDialog } from "@/app/components/modals/OperationalDialog";
import { OperationalDialogHeader } from "@/app/components/modals/OperationalDialogHeader";
import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { PrestamoEditRecipientFields } from "./PrestamoEditRecipientFields";
import { PrestamoGeneralFields } from "./PrestamoGeneralFields";
import { PrestamoEditEquipmentFields } from "./PrestamoEditEquipmentFields";
import { changePrestamoEditClass } from "./changePrestamoEditClass";
import type { PrestamoEditDialogProps } from "./PrestamoEditDialogProps";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function PrestamoEditDialog({
  draft,
  destinatarioOptions,
  maxDate,
  saving,
  error,
  setDraft,
  onClose,
  onSubmit,
}: PrestamoEditDialogProps) {
  const returned = draft.prestamo.estado === "DEVUELTO";
  function patchDraft(patch: Partial<PrestamoEditDraft>) {
    setDraft((current) => (current ? { ...current, ...patch } : current));
  }
  const returnDate = returned
    ? {
        value: draft.fechaDevolucion,
        onChange: (value: string) => patchDraft({ fechaDevolucion: value }),
      }
    : undefined;

  return (
    <OperationalDialog
      size="xl"
      busy={saving}
      onClose={onClose}
      description="Corrección administrativa del préstamo. El motivo es obligatorio."
    >
      <div className="space-y-4">
        <OperationalDialogHeader title="Editar préstamo (admin)" onClose={onClose} busy={saving}>
          <p className="text-sm text-military-deep">{draft.prestamo.reciboNumero}</p>
        </OperationalDialogHeader>
        <PrestamoEditRecipientFields
          draft={draft}
          destinatarioOptions={destinatarioOptions}
          saving={saving}
          onClassChange={(value) =>
            setDraft((current) => (current ? changePrestamoEditClass(current, value) : current))
          }
          onTypeChange={(value) => patchDraft({ destinatarioTipo: value, destinatarioCi: "" })}
          onCiChange={(value) => patchDraft({ destinatarioCi: value })}
          onExternalChange={(field, value) => patchDraft({ [field]: value })}
        />
        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <PrestamoGeneralFields
            fechaPrestamo={draft.fechaPrestamo}
            fechaEstimadaDevolucionTexto={draft.fechaEstimadaDevolucionTexto}
            comentarios={draft.comentarios}
            maxDate={maxDate}
            saving={saving}
            showEstimatedPlaceholder={false}
            returnDate={returnDate}
            onChange={(field, value) => patchDraft({ [field]: value })}
          />
        </div>
        <PrestamoEditEquipmentFields
          items={draft.equipos}
          returned={returned}
          saving={saving}
          onChange={(index, patch) =>
            setDraft((current) => {
              if (!current) return current;
              const equipos = [...current.equipos];
              equipos[index] = { ...equipos[index], ...patch };
              return { ...current, equipos };
            })
          }
        />
        <FormField label="Motivo de la corrección (obligatorio para auditoría)">
          <Input
            value={draft.motivo}
            disabled={saving}
            onChange={(event) => patchDraft({ motivo: event.target.value })}
          />
        </FormField>
        {error ? (
          <p role="alert" className="text-sm font-semibold text-status-error">
            {error}
          </p>
        ) : null}
        <footer className="flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={saving}>
            {saving ? "Guardando..." : "Guardar cambios"}
          </Button>
        </footer>
      </div>
    </OperationalDialog>
  );
}
