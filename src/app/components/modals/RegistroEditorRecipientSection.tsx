import { RegistroRecintoFields } from "./RegistroRecintoFields";
import { RegistroExternoFields } from "./RegistroExternoFields";
import { RegistroPersonalSelector } from "./RegistroPersonalSelector";
import type { RegistroEditorRecipientSectionProps } from "./RegistroEditorRecipientSectionProps";

export function RegistroEditorRecipientSection(props: RegistroEditorRecipientSectionProps) {
  const {
    draft,
    saving,
    selectedCis,
    showRecintoFields,
    showExternoFields,
    canIncludeFueraDeHoja,
    showPersonalDestinatarios,
  } = props;
  return (
    <>
      {showRecintoFields ? (
        <RegistroRecintoFields
          clase={draft.recintoClase}
          nombre={draft.recintoNombre}
          grado={draft.recintoResponsableGrado}
          ci={draft.recintoResponsableCi}
          nombres={draft.recintoResponsableNombre}
          apellidos={draft.recintoResponsableApellido}
          saving={saving}
          onClaseChange={props.onRecintoClaseChange}
          onNombreChange={props.onRecintoNombreChange}
          onGradoChange={props.onRecintoResponsableGradoChange}
          onCiChange={props.onRecintoResponsableCiChange}
          onNombresChange={props.onRecintoResponsableNombreChange}
          onApellidosChange={props.onRecintoResponsableApellidoChange}
        />
      ) : null}
  
      {showExternoFields ? (
        <RegistroExternoFields
          grado={draft.destinatarioExternoGrado}
          ci={draft.destinatarioExternoCi}
          nombres={draft.destinatarioExternoNombre}
          apellidos={draft.destinatarioExternoApellido}
          unidad={draft.destinatarioExternoUnidadDestino}
          saving={saving}
          onGradoChange={props.onDestinatarioExternoGradoChange}
          onCiChange={props.onDestinatarioExternoCiChange}
          onNombresChange={props.onDestinatarioExternoNombreChange}
          onApellidosChange={props.onDestinatarioExternoApellidoChange}
          onUnidadChange={props.onDestinatarioExternoUnidadDestinoChange}
        />
      ) : null}
  
      {canIncludeFueraDeHoja ? (
        <label className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <input
            type="checkbox"
            checked={draft.incluirFueraDeHoja}
            disabled={saving}
            onChange={props.onToggleIncluirFueraDeHoja}
            className="mt-0.5"
          />
          <span>Incluir equipos fuera de hoja de entrega (no visibles en la hoja estándar).</span>
        </label>
      ) : null}
  
      {showPersonalDestinatarios ? (
        <RegistroPersonalSelector
          personal={props.personalFiltrado}
          mandos={props.oficialesSuboficiales}
          selectedCis={selectedCis}
          query={props.destinatarioSearch}
          saving={saving}
          onQueryChange={props.onQueryChange}
          onToggle={props.onToggleDestinatario}
          onSelectAll={props.onSelectAllDestinatarios}
          onClear={props.onClearDestinatarios}
        />
      ) : null}
    </>
  );
}
