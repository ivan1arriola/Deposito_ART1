import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { TALLA_KEYS, TALLA_LABELS } from "@/lib/tallas";
import type { PersonalTallasFieldsProps } from "./PersonalTallasFieldsProps";

export function PersonalTallasFields({ values, options, onChange }: PersonalTallasFieldsProps) {
  return (
    <fieldset className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
      <legend className="px-1 text-base font-semibold text-military-deep">Tallas y medidas</legend>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
        {TALLA_KEYS.map((key) => (
          <FormField key={key} label={`Talla ${TALLA_LABELS[key]}`}>
            <Select value={values[key]} onChange={(event) => onChange(key, event.target.value)}>
              <option value="">Seleccionar</option>
              {options[key].map((option) => (
                <option key={`${key}-${option}`} value={option}>
                  {option}
                </option>
              ))}
            </Select>
          </FormField>
        ))}
      </div>
    </fieldset>
  );
}
