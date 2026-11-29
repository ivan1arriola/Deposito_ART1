import type { Equipo } from "@/types/entities";
import type { PrestamoDraftEquipo } from "@/types/forms";

export interface PrestamoEquipmentRowsProps {
  items: PrestamoDraftEquipo[];
  catalog: Equipo[];
  saving: boolean;
  showTypeLabel?: boolean;
  onItemChange: (index: number, field: keyof PrestamoDraftEquipo, value: string) => void;
  onRemove: (index: number) => void;
}
