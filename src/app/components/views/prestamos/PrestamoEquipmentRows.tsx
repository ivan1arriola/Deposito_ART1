import { PrestamoEquipmentRow } from "./PrestamoEquipmentRow";
import type { PrestamoEquipmentRowsProps } from "./PrestamoEquipmentRowsProps";

export function PrestamoEquipmentRows({
  items,
  catalog,
  saving,
  showTypeLabel = false,
  onItemChange,
  onRemove,
}: PrestamoEquipmentRowsProps) {
  return (
    <>
      {items.map((item, index) => {
        const available = catalog.filter(
          (equipo) =>
            equipo.equipoId === item.equipoId ||
            !items.some(
              (other, otherIndex) => otherIndex !== index && other.equipoId === equipo.equipoId
            )
        );
        return (
          <PrestamoEquipmentRow
            key={`prestamo-equipo-${index}`}
            item={item}
            catalog={available}
            saving={saving}
            showTypeLabel={showTypeLabel}
            canRemove={items.length > 1}
            onChange={(field, value) => onItemChange(index, field, value)}
            onRemove={() => onRemove(index)}
          />
        );
      })}
    </>
  );
}
