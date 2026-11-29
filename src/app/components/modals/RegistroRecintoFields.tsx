import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { RegistroDestinatarioIdentityFields } from "./RegistroDestinatarioIdentityFields";
import type { RegistroRecintoFieldsProps } from "./RegistroRecintoFieldsProps";

export function RegistroRecintoFields({
  clase,
  nombre,
  onClaseChange,
  onNombreChange,
  ...responsable
}: RegistroRecintoFieldsProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[180px_minmax(0,1fr)]">
        <FormField label="Clase de recinto">
          <Select
            value={clase}
            disabled={responsable.saving}
            onChange={(event) => onClaseChange(event.target.value as typeof clase)}
          >
            <option value="INTERNO">Dentro de la unidad</option>
            <option value="EXTERNO">Fuera de la unidad</option>
          </Select>
        </FormField>
        <FormField label="Nombre del recinto">
          <Input
            value={nombre}
            disabled={responsable.saving}
            onChange={(event) => onNombreChange(event.target.value)}
            placeholder="Ej.: Batería A / Ministerio de Defensa"
          />
        </FormField>
      </div>

      <fieldset className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-3">
        <legend className="px-1 text-base font-semibold text-military-deep">
          Responsable a cargo (quien recibe)
        </legend>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <RegistroDestinatarioIdentityFields {...responsable} optional />
        </div>
      </fieldset>
    </div>
  );
}
