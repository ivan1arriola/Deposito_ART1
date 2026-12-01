import { DateTextInput } from "@/app/components/shared/DateTextInput";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { fieldControlClass } from "@/components/ui/field-control.styles";
import type { RegistroGeneralFieldsProps } from "./RegistroGeneralFieldsProps";

export function RegistroGeneralFields({
  tipo,
  destinatarioTipo,
  fecha,
  comentarios,
  maxFechaIngreso,
  isRectificacion,
  saving,
  onDestinatarioTipoChange,
  onDateChange,
  onComentariosChange,
}: RegistroGeneralFieldsProps) {
  return (
    <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
      {!isRectificacion ? (
        <div className="sm:col-span-2">
          <FormField label="Tipo de destinatario">
            <Select
              value={destinatarioTipo}
              disabled={saving}
              onChange={(event) =>
                onDestinatarioTipoChange(event.target.value as typeof destinatarioTipo)
              }
            >
              <option value="PERSONAL">Personal</option>
              {tipo === "ASIGNACION" ? <option value="RECINTO">Recinto</option> : null}
              {tipo === "ASIGNACION" ? <option value="EXTERNO">Externo</option> : null}
            </Select>
          </FormField>
        </div>
      ) : null}
      <FormField label="Fecha">
        <DateTextInput
          value={fecha}
          disabled={saving}
          onChange={onDateChange}
          ariaLabel={`Fecha del movimiento. Maximo ${maxFechaIngreso}`}
          className={fieldControlClass}
        />
      </FormField>
      <FormField label="Comentarios (opcional)">
        <Input
          value={comentarios}
          disabled={saving}
          onChange={(event) => onComentariosChange(event.target.value)}
          placeholder="Detalle breve"
        />
      </FormField>
    </div>
  );
}
