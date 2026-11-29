import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { RegistroDestinatarioIdentityFields } from "./RegistroDestinatarioIdentityFields";
import type { RegistroExternoFieldsProps } from "./RegistroExternoFieldsProps";

export function RegistroExternoFields({
  unidad,
  onUnidadChange,
  ...destinatario
}: RegistroExternoFieldsProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      <RegistroDestinatarioIdentityFields {...destinatario} />
      <div className="sm:col-span-2">
        <FormField label="Unidad de destino">
          <Input
            value={unidad}
            disabled={destinatario.saving}
            onChange={(event) => onUnidadChange(event.target.value)}
            placeholder="Ej.: Brigada de Infantería No. 5"
          />
        </FormField>
      </div>
    </div>
  );
}
