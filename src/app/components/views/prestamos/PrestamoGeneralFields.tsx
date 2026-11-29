import { DateTextInput } from "@/app/components/shared/DateTextInput";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { fieldControlClass } from "@/components/ui/field-control.styles";
import type { PrestamoGeneralFieldsProps } from "./PrestamoGeneralFieldsProps";

export function PrestamoGeneralFields({
  fechaPrestamo,
  fechaEstimadaDevolucionTexto,
  comentarios,
  maxDate,
  saving,
  fullWidthComments = false,
  commentsPlaceholder,
  onChange,
}: PrestamoGeneralFieldsProps) {
  return (
    <>
      <FormField label="Fecha préstamo">
        <DateTextInput
          value={fechaPrestamo}
          disabled={saving}
          onChange={(value) => onChange("fechaPrestamo", value)}
          ariaLabel={`Fecha del préstamo. Maximo ${maxDate}`}
          className={fieldControlClass}
        />
      </FormField>
      <FormField label="Fecha estimada devolución (texto)">
        <Input
          value={fechaEstimadaDevolucionTexto}
          disabled={saving}
          onChange={(event) => onChange("fechaEstimadaDevolucionTexto", event.target.value)}
          placeholder="Ej: 10 dias, fin de campana, 2 semanas"
        />
      </FormField>
      <div className={fullWidthComments ? "md:col-span-2" : undefined}>
        <FormField label="Comentarios">
          <Input
            value={comentarios}
            disabled={saving}
            onChange={(event) => onChange("comentarios", event.target.value)}
            placeholder={commentsPlaceholder}
          />
        </FormField>
      </div>
    </>
  );
}
