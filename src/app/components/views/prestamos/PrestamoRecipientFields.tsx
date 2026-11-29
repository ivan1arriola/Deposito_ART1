import { DestinatarioSearchSelect } from "@/app/components/shared/DestinatarioSearchSelect";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { PrestamoExternalFields } from "./PrestamoExternalFields";
import type { PrestamoRecipientFieldsProps } from "./PrestamoRecipientFieldsProps";

const recipientLabels = {
  PERSONAL: "subalternos",
  OFICIAL: "oficiales",
  SUBOFICIAL: "suboficiales",
} as const;

export function PrestamoRecipientFields({
  draft,
  destinatarioOptions,
  actuanteOptions,
  saving,
  detailed = false,
  onChange,
}: PrestamoRecipientFieldsProps) {
  const recipientPlaceholder = detailed
    ? `Buscar ${recipientLabels[draft.destinatarioTipo]} por grado, apellido, nombre o CI`
    : undefined;
  const actuantePlaceholder = detailed
    ? "Buscar oficial, suboficial o sargento por grado, apellido o CI"
    : undefined;
  const actuanteClass = detailed ? "md:col-span-2" : "";

  return (
    <>
      <div className="md:col-span-2">
        <FormField label="Clase de préstamo">
          <Select
            value={draft.clasePrestamo}
            disabled={saving}
            onChange={(event) => onChange("clasePrestamo", event.target.value)}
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
              onChange={(event) => onChange("destinatarioTipo", event.target.value)}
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
              placeholder={recipientPlaceholder}
              onChange={(ci) => onChange("destinatarioCi", ci)}
            />
          </div>
        </>
      ) : null}
      {draft.clasePrestamo === "EXTERNO" ? (
        <PrestamoExternalFields
          draft={draft}
          saving={saving}
          detailed={detailed}
          onChange={onChange}
        />
      ) : null}
      {draft.clasePrestamo === "PENDIENTE" ? (
        <p className="rounded-lg border border-dashed border-amber-300 bg-amber-50 px-3 py-2 text-sm text-amber-800 md:col-span-2">
          {detailed
            ? "El préstamo se guardará sin destinatario y luego podrá completarse desde la edición."
            : "Este préstamo se guardará sin destinatario hasta completarlo después."}
        </p>
      ) : null}
      <div className={`text-base font-semibold text-military-deep ${actuanteClass}`}>
        Por orden de
        <DestinatarioSearchSelect
          options={actuanteOptions}
          value={draft.actuanteCi}
          disabled={saving}
          placeholder={actuantePlaceholder}
          onChange={(ci) => onChange("actuanteCi", ci)}
        />
      </div>
    </>
  );
}
