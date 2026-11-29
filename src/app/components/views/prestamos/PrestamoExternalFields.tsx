import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { PrestamoExternalFieldsProps } from "./PrestamoExternalFieldsProps";

export function PrestamoExternalFields({
  draft,
  saving,
  detailed = false,
  onChange,
}: PrestamoExternalFieldsProps) {
  return (
    <>
      <FormField label="Grado">
        <Input
          value={draft.destinatarioExternoGrado}
          disabled={saving}
          placeholder={detailed ? "Ej: Sgto., Tte., Cabo" : undefined}
          onChange={(event) => onChange("destinatarioExternoGrado", event.target.value)}
        />
      </FormField>
      <FormField label="Cédula de identidad">
        <Input
          value={draft.destinatarioExternoCi}
          disabled={saving}
          placeholder={detailed ? "Solo números" : undefined}
          onChange={(event) => onChange("destinatarioExternoCi", event.target.value)}
        />
      </FormField>
      <FormField label="Nombre">
        <Input
          value={draft.destinatarioExternoNombre}
          disabled={saving}
          onChange={(event) => onChange("destinatarioExternoNombre", event.target.value)}
        />
      </FormField>
      <FormField label="Apellido">
        <Input
          value={draft.destinatarioExternoApellido}
          disabled={saving}
          onChange={(event) => onChange("destinatarioExternoApellido", event.target.value)}
        />
      </FormField>
      <div className="md:col-span-2">
        <FormField label="Unidad de destino">
          <Input
            value={draft.destinatarioExternoUnidadDestino}
            disabled={saving}
            placeholder={detailed ? "Unidad u organismo externo" : undefined}
            onChange={(event) => onChange("destinatarioExternoUnidadDestino", event.target.value)}
          />
        </FormField>
      </div>
    </>
  );
}
