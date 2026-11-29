import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import type { RegistroEquipoFieldsProps } from "./RegistroEquipoFieldsProps";

export function RegistroEquipoFields({
  items,
  catalog,
  includeInactiveItems,
  saving,
  onItemChange,
  onRemoveEquipo,
}: RegistroEquipoFieldsProps) {
  const sortedCatalog = [...catalog].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
  );

  return (
    <fieldset className="mt-3 space-y-2">
      <legend className="text-base font-semibold text-military-deep">Equipos del movimiento</legend>
      {items.map((equipo, index) => (
        <div
          key={`reg-equipo-${index}`}
          className="grid grid-cols-1 gap-2 sm:grid-cols-[minmax(0,1fr)_110px_auto]"
        >
          <Select
            aria-label={`Equipo ${index + 1}`}
            value={equipo.equipoId}
            disabled={saving}
            onChange={(event) => onItemChange(index, "equipoId", event.target.value)}
          >
            <option value="">Seleccionar equipo</option>
            {sortedCatalog
              .filter((catalogItem) => {
                if (
                  !includeInactiveItems &&
                  !catalogItem.activo &&
                  catalogItem.equipoId !== equipo.equipoId
                )
                  return false;
                if (catalogItem.equipoId === equipo.equipoId) return true;
                return !items.some(
                  (selectedItem, selectedIndex) =>
                    selectedIndex !== index && selectedItem.equipoId === catalogItem.equipoId
                );
              })
              .map((catalogItem) => (
                <option key={catalogItem.equipoId} value={catalogItem.equipoId}>
                  {catalogItem.activo
                    ? catalogItem.nombre
                    : `${catalogItem.nombre} (fuera de hoja)`}
                </option>
              ))}
          </Select>
          <Input
            aria-label={`Cantidad del equipo ${index + 1}`}
            type="number"
            min={1}
            value={equipo.cantidad}
            disabled={saving}
            onChange={(event) => onItemChange(index, "cantidad", event.target.value)}
          />
          <Button
            variant="danger"
            onClick={() => onRemoveEquipo(index)}
            disabled={saving || items.length <= 1}
          >
            Quitar
          </Button>
        </div>
      ))}
    </fieldset>
  );
}
