import type { Equipo } from "@/types/entities";
import type { PrestamoDraftEquipo } from "@/types/forms";

export interface PrestamoEquipmentRowProps {
  item: PrestamoDraftEquipo;
  catalog: Equipo[];
  saving: boolean;
  showTypeLabel: boolean;
  canRemove: boolean;
  onChange: (field: keyof PrestamoDraftEquipo, value: string) => void;
  onRemove: () => void;
}
