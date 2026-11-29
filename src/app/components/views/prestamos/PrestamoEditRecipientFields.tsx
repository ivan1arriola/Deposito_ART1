import { DestinatarioSearchSelect } from "@/app/components/shared/DestinatarioSearchSelect";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { destinatarioTipoLabel } from "../formularios-prestamos/utils";
import { PrestamoExternalFields } from "./PrestamoExternalFields";
import type { PrestamoEditRecipientFieldsProps } from "./PrestamoEditRecipientFieldsProps";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function PrestamoEditRecipientFields({
  draft,
  destinatarioOptions,
  saving,
  onClassChange,
  onTypeChange,
  onCiChange,
  onExternalChange,
}: PrestamoEditRecipientFieldsProps) {
  const typeLabel = destinatarioTipoLabel(draft.destinatarioTipo).toLowerCase();
  const placeholder = `Buscar ${typeLabel} por grado, apellido, nombre o CI`;
  return (
    <section className="grid grid-cols-1 gap-3 md:grid-cols-2">
      <div className="md:col-span-2">
        <FormField label="Clase de préstamo">
          <Select
            value={draft.clasePrestamo}
            disabled={saving}
            onChange={(event) =>
              onClassChange(event.target.value as PrestamoEditDraft["clasePrestamo"])
            }
          >
            <option value="INTERNO">Interno</option>
            <option value="EXTERNO">Externo</option>
            <option value="PENDIENTE">Completar después</option>
          </Select>
        </FormField>
      </div>
      {draft.clasePrestamo === "INTERNO" ? (
        <>
          <FormField label="Tipo destinatario">
            <Select
              value={draft.destinatarioTipo}
              disabled={saving}
              onChange={(event) =>
                onTypeChange(event.target.value as PrestamoEditDraft["destinatarioTipo"])
              }
            >
              <option value="PERSONAL">Subalternos</option>
              <option value="OFICIAL">Oficiales</option>
              <option value="SUBOFICIAL">Suboficiales</option>
            </Select>
          </FormField>
          <div className="text-base font-semibold text-military-deep">
            Destinatario interno
            <DestinatarioSearchSelect
              key={draft.destinatarioTipo}
              options={destinatarioOptions}
              value={draft.destinatarioCi}
              disabled={saving}
              placeholder={placeholder}
              onChange={onCiChange}
            />
          </div>
        </>
      ) : null}
      {draft.clasePrestamo === "EXTERNO" ? (
        <PrestamoExternalFields draft={draft} saving={saving} onChange={onExternalChange} />
      ) : null}
      {draft.clasePrestamo === "PENDIENTE" ? (
        <p className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 md:col-span-2">
          El préstamo quedará sin destinatario hasta completarlo más adelante.
        </p>
      ) : null}
    </section>
  );
}
