import type { Equipo } from "@/types/entities";
import type { RegistroDraft } from "@/types/forms";

export interface RegistroEquipoFieldsProps {
  items: RegistroDraft["equipos"];
  catalog: ReadonlyArray<Pick<Equipo, "equipoId" | "nombre" | "activo">>;
  includeInactiveItems: boolean;
  saving: boolean;
  onItemChange: (index: number, field: "equipoId" | "cantidad", value: string) => void;
  onRemoveEquipo: (index: number) => void;
}
