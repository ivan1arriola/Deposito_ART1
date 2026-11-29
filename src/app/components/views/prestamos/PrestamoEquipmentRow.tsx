import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { ESTADO_OPTIONS } from "./estado-options";
import type { PrestamoEquipmentRowProps } from "./PrestamoEquipmentRowProps";

export function PrestamoEquipmentRow({
  item,
  catalog,
  saving,
  showTypeLabel,
  canRemove,
  onChange,
  onRemove,
}: PrestamoEquipmentRowProps) {
  return (
    <div className="grid grid-cols-1 gap-3 rounded-[var(--radius-md)] border border-[var(--military-600)] bg-military-surface p-3 sm:grid-cols-2 xl:grid-cols-[minmax(0,1fr)_100px_130px_minmax(0,1fr)_auto]">
      <FormField label="Equipo">
        <Select
          value={item.equipoId}
          disabled={saving}
          onChange={(event) => onChange("equipoId", event.target.value)}
        >
          <option value="">Seleccionar equipo</option>
          {catalog.map((equipo) => (
            <option key={equipo.equipoId} value={equipo.equipoId}>
              {equipo.nombre}
              {showTypeLabel && equipo.tipoLabel && equipo.tipoLabel !== "General"
                ? ` (${equipo.tipoLabel})`
                : ""}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Cantidad">
        <Input
          type="number"
          min={1}
          value={item.cantidad}
          disabled={saving}
          onChange={(event) => onChange("cantidad", event.target.value)}
        />
      </FormField>
      <FormField label="Estado">
        <Select
          value={item.estadoEntrega}
          disabled={saving}
          onChange={(event) => onChange("estadoEntrega", event.target.value)}
        >
          {ESTADO_OPTIONS.map((estado) => (
            <option key={estado} value={estado}>
              {estado}
            </option>
          ))}
        </Select>
      </FormField>
      <FormField label="Comentario">
        <Input
          value={item.comentarioEntrega}
          disabled={saving}
          placeholder="Comentario del equipo (opcional)"
          onChange={(event) => onChange("comentarioEntrega", event.target.value)}
        />
      </FormField>
      <div className="flex items-end">
        <Button variant="danger" onClick={onRemove} disabled={saving || !canRemove}>
          Quitar
        </Button>
      </div>
    </div>
  );
}
