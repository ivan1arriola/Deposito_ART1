import { PrestamoEditEquipmentRow } from "./PrestamoEditEquipmentRow";
import type { PrestamoEditEquipmentFieldsProps } from "./PrestamoEditEquipmentFieldsProps";

export function PrestamoEditEquipmentFields({
  items,
  returned,
  saving,
  onChange,
}: PrestamoEditEquipmentFieldsProps) {
  return (
    <section className="space-y-3">
      <h4 className="text-base font-semibold text-military-deep">Equipos</h4>
      {items.map((item, index) => (
        <PrestamoEditEquipmentRow
          key={item.equipoId}
          item={item}
          returned={returned}
          saving={saving}
          onChange={(patch) => onChange(index, patch)}
        />
      ))}
    </section>
  );
}
