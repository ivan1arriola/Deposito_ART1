import type { PrestamoEditEquipmentDraft } from "./PrestamoEditEquipmentDraft";

export interface PrestamoEditEquipmentFieldsProps {
  items: PrestamoEditEquipmentDraft[];
  returned: boolean;
  saving: boolean;
  onChange: (
    index: number,
    patch: Partial<Omit<PrestamoEditEquipmentDraft, "equipoId" | "nombre">>
  ) => void;
}
