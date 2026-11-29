import type { Equipo, OficialSuboficial, Personal } from "@/types/entities";
import type { RegistroDraft } from "@/types/forms";

export interface RegistroEditorModalProps {
  draft: RegistroDraft | null;
  personaLabel: string | null;
  personalFiltrado: Personal[];
  oficialesSuboficiales: OficialSuboficial[];
  equiposOrdenados: Equipo[];
  maxFechaIngreso: string;
  saving: boolean;
  onClose: () => void;
  onDateChange: (value: string) => void;
  onComentariosChange: (value: string) => void;
  onDestinatarioTipoChange: (value: RegistroDraft["destinatarioTipo"]) => void;
  onRecintoClaseChange: (value: RegistroDraft["recintoClase"]) => void;
  onRecintoNombreChange: (value: string) => void;
  onRecintoResponsableGradoChange: (value: string) => void;
  onRecintoResponsableNombreChange: (value: string) => void;
  onRecintoResponsableApellidoChange: (value: string) => void;
  onRecintoResponsableCiChange: (value: string) => void;
  onDestinatarioExternoGradoChange: (value: string) => void;
  onDestinatarioExternoNombreChange: (value: string) => void;
  onDestinatarioExternoApellidoChange: (value: string) => void;
  onDestinatarioExternoCiChange: (value: string) => void;
  onDestinatarioExternoUnidadDestinoChange: (value: string) => void;
  onToggleIncluirFueraDeHoja: () => void;
  onToggleDestinatario: (ci: string) => void;
  onSelectAllDestinatarios: () => void;
  onClearDestinatarios: () => void;
  onItemChange: (index: number, field: "equipoId" | "cantidad", value: string) => void;
  onAddItem: () => void;
  onRemoveEquipo: (index: number) => void;
  onSubmit: () => void;
  onSubmitAndPrint: () => void;
}
