import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { RegistroDestinatarioIdentityFieldsProps } from "./RegistroDestinatarioIdentityFieldsProps";

export function RegistroDestinatarioIdentityFields({
  grado,
  ci,
  nombres,
  apellidos,
  saving,
  optional = false,
  onGradoChange,
  onCiChange,
  onNombresChange,
  onApellidosChange,
}: RegistroDestinatarioIdentityFieldsProps) {
  return (
    <>
      <FormField label={optional ? "Grado (opcional)" : "Grado"}>
        <Input
          value={grado}
          disabled={saving}
          onChange={(event) => onGradoChange(event.target.value)}
          placeholder={optional ? "Ej.: Sdo. 1ro." : "Ej.: Tte. 1ro."}
        />
      </FormField>
      <FormField label={optional ? "CI (opcional)" : "CI"}>
        <Input
          value={ci}
          disabled={saving}
          onChange={(event) => onCiChange(event.target.value)}
          placeholder="Ej.: 5.123.456-7"
        />
      </FormField>
      <FormField label={optional ? "Nombres (opcional)" : "Nombre"}>
        <Input
          value={nombres}
          disabled={saving}
          onChange={(event) => onNombresChange(event.target.value)}
          placeholder={optional ? "Nombres" : "Nombre"}
        />
      </FormField>
      <FormField label={optional ? "Apellidos (opcional)" : "Apellido"}>
        <Input
          value={apellidos}
          disabled={saving}
          onChange={(event) => onApellidosChange(event.target.value)}
          placeholder={optional ? "Apellidos" : "Apellido"}
        />
      </FormField>
    </>
  );
}
