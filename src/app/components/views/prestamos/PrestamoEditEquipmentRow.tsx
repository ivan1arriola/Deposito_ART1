import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { PrestamoEstadoEquipo } from "@/types/forms";
import { ESTADO_OPTIONS } from "./estado-options";
import type { PrestamoEditEquipmentRowProps } from "./PrestamoEditEquipmentRowProps";

export function PrestamoEditEquipmentRow({
  item,
  returned,
  saving,
  onChange,
}: PrestamoEditEquipmentRowProps) {
  return (
    <fieldset className="space-y-3 rounded-[var(--radius-md)] border border-[var(--military-600)] bg-military-surface p-3">
      <legend className="px-1 text-base font-semibold text-military-deep">{item.nombre}</legend>
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[100px_140px_minmax(0,1fr)]">
        <FormField label="Cantidad">
          <Input
            type="number"
            min={1}
            value={item.cantidad}
            disabled={saving}
            onChange={(event) => onChange({ cantidad: event.target.value })}
          />
        </FormField>
        <FormField label="Estado de entrega">
          <Select
            value={item.estadoEntrega}
            disabled={saving}
            onChange={(event) =>
              onChange({ estadoEntrega: event.target.value as PrestamoEstadoEquipo })
            }
          >
            {ESTADO_OPTIONS.map((estado) => (
              <option key={estado} value={estado}>
                {estado}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Comentario de entrega">
          <Input
            value={item.comentarioEntrega}
            disabled={saving}
            placeholder="Comentario entrega (opcional)"
            onChange={(event) => onChange({ comentarioEntrega: event.target.value })}
          />
        </FormField>
      </div>
      {returned ? (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-[140px_minmax(0,1fr)]">
          <FormField label="Estado de devolución">
            <Select
              value={item.estadoDevolucion}
              disabled={saving}
              onChange={(event) =>
                onChange({ estadoDevolucion: event.target.value as PrestamoEstadoEquipo })
              }
            >
              {ESTADO_OPTIONS.map((estado) => (
                <option key={estado} value={estado}>
                  {estado}
                </option>
              ))}
            </Select>
          </FormField>
          <FormField label="Comentario de devolución">
            <Input
              value={item.comentarioDevolucion}
              disabled={saving}
              placeholder="Comentario devolución (opcional)"
              onChange={(event) => onChange({ comentarioDevolucion: event.target.value })}
            />
          </FormField>
        </div>
      ) : null}
    </fieldset>
  );
}
