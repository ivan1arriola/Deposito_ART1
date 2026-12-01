import type { ReactNode } from "react";
import type { Equipo, EquipoTipo, TipoEquipo } from "@/types/entities";
import type { MainView } from "@/types/views";

export type EquiposConfigViewProps = {
  canWrite: boolean;
  equipos: Equipo[];
  tiposEquipo: EquipoTipo[];
  equiposActivosEnPantalla: Equipo[];
  equiposInactivos: Equipo[];
  equiposInactivosEnPantalla: Equipo[];
  hasEquipoOrderDraftChanges: boolean;
  hasEquipoInactivoOrderDraftChanges: boolean;
  onNavigateView: (view: MainView) => void;
  onSaveEquipoOrder: () => void;
  onResetEquipoOrderDraft: () => void;
  onSaveEquipoInactivoOrder: () => void;
  onResetEquipoInactivoOrderDraft: () => void;
  renderEquipoCard: (
    equipo: Equipo,
    options?: {
      reorderableInActiveList?: boolean;
      reorderableInInactiveList?: boolean;
      orderIndex?: number;
      orderCount?: number;
      orderGroupType?: TipoEquipo;
    }
  ) => ReactNode;
};
