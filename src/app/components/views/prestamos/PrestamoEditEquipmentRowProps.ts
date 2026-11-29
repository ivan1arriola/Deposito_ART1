import type { PrestamoEditEquipmentDraft } from "./PrestamoEditEquipmentDraft";

export interface PrestamoEditEquipmentRowProps {
  item: PrestamoEditEquipmentDraft;
  returned: boolean;
  saving: boolean;
  onChange: (patch: Partial<Omit<PrestamoEditEquipmentDraft, "equipoId" | "nombre">>) => void;
}
