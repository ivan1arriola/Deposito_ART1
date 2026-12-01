import type { RegistroEditorSessionProps } from "./RegistroEditorSessionProps";

export interface RegistroEditorRecipientSectionProps extends Pick<
  RegistroEditorSessionProps,
  | "draft"
  | "saving"
  | "personalFiltrado"
  | "oficialesSuboficiales"
  | "destinatarioSearch"
  | "onQueryChange"
  | "onRecintoClaseChange"
  | "onRecintoNombreChange"
  | "onRecintoResponsableGradoChange"
  | "onRecintoResponsableCiChange"
  | "onRecintoResponsableNombreChange"
  | "onRecintoResponsableApellidoChange"
  | "onDestinatarioExternoGradoChange"
  | "onDestinatarioExternoCiChange"
  | "onDestinatarioExternoNombreChange"
  | "onDestinatarioExternoApellidoChange"
  | "onDestinatarioExternoUnidadDestinoChange"
  | "onToggleIncluirFueraDeHoja"
  | "onToggleDestinatario"
  | "onSelectAllDestinatarios"
  | "onClearDestinatarios"
> {
  selectedCis: string[];
  showRecintoFields: boolean;
  showExternoFields: boolean;
  canIncludeFueraDeHoja: boolean;
  showPersonalDestinatarios: boolean;
}
