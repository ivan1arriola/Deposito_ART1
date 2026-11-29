"use client";

import { formatUruguayanCi } from "@/lib/ci";
import { OperationalDialogHeader } from "./OperationalDialogHeader";
import { OperationalDialog } from "./OperationalDialog";
import { RegistroEquipoFields } from "./RegistroEquipoFields";
import { RegistroRecintoFields } from "./RegistroRecintoFields";
import { RegistroExternoFields } from "./RegistroExternoFields";
import { RegistroPersonalSelector } from "./RegistroPersonalSelector";
import { RegistroEditorActions } from "./RegistroEditorActions";
import { RegistroGeneralFields } from "./RegistroGeneralFields";
import { deriveRegistroEditorState } from "./deriveRegistroEditorState";
import type { RegistroEditorSessionProps } from "./RegistroEditorSessionProps";
import { ConfirmDialogModal } from "./ConfirmDialog";
import { useRegistroDraftCloseGuard } from "./useRegistroDraftCloseGuard";

export function RegistroEditorSession({
  draft,
  personaLabel,
  personalFiltrado,
  oficialesSuboficiales,
  equiposOrdenados,
  maxFechaIngreso,
  saving,
  onClose,
  onDateChange,
  onComentariosChange,
  onDestinatarioTipoChange,
  onRecintoClaseChange,
  onRecintoNombreChange,
  onRecintoResponsableGradoChange,
  onRecintoResponsableNombreChange,
  onRecintoResponsableApellidoChange,
  onRecintoResponsableCiChange,
  onDestinatarioExternoGradoChange,
  onDestinatarioExternoNombreChange,
  onDestinatarioExternoApellidoChange,
  onDestinatarioExternoCiChange,
  onDestinatarioExternoUnidadDestinoChange,
  onToggleIncluirFueraDeHoja,
  onToggleDestinatario,
  onSelectAllDestinatarios,
  onClearDestinatarios,
  onItemChange,
  onAddItem,
  onRemoveEquipo,
  onSubmit,
  onSubmitAndPrint,
  destinatarioSearch,
  onQueryChange,
}: RegistroEditorSessionProps) {
  const guard = useRegistroDraftCloseGuard(draft, saving, onClose);
  const {
    isRectificacion,
    movementLabel,
    selectedCis,
    canIncludeFueraDeHoja,
    includeInactiveItems,
    showPersonalDestinatarios,
    showRecintoFields,
    showExternoFields,
    canPrintReceipt,
  } = deriveRegistroEditorState(draft);

  return (
    <OperationalDialog
      description="Datos y equipos del movimiento"
      onClose={guard.requestClose}
      size="lg"
      busy={saving}
      closeOnBackdrop={false}
    >
      <OperationalDialogHeader
        title={`${isRectificacion ? "Rectificar" : "Registrar"} ${movementLabel}`}
        onClose={guard.requestClose}
        busy={saving}
      >
        {isRectificacion ? (
          <p className="text-xs text-stone-600">{`CI: ${formatUruguayanCi(draft.ci)}`}</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "PERSONAL" ? (
          <p className="text-xs text-stone-600">{`Destinatarios seleccionados: ${selectedCis.length}`}</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "RECINTO" ? (
          <p className="text-xs text-stone-600">Destino: recinto</p>
        ) : null}
        {!isRectificacion && draft.destinatarioTipo === "EXTERNO" ? (
          <p className="text-xs text-stone-600">Destino: externo</p>
        ) : null}
        {draft.modo === "rectificar" && draft.registroId ? (
          <p className="text-xs text-stone-600">{`Registro #${draft.registroId}`}</p>
        ) : null}
        {personaLabel ? (
          <p className="text-xs font-medium text-stone-700">{`Subalterno: ${personaLabel}`}</p>
        ) : null}
      </OperationalDialogHeader>

      {saving ? (
        <p className="mt-2 rounded-lg border border-sky-200 bg-sky-50 px-3 py-2 text-xs font-semibold text-sky-800">
          Actualizando movimiento...
        </p>
      ) : null}

      <RegistroGeneralFields
        tipo={draft.tipo}
        destinatarioTipo={draft.destinatarioTipo}
        fecha={draft.fecha}
        comentarios={draft.comentarios}
        maxFechaIngreso={maxFechaIngreso}
        isRectificacion={isRectificacion}
        saving={saving}
        onDestinatarioTipoChange={onDestinatarioTipoChange}
        onDateChange={onDateChange}
        onComentariosChange={onComentariosChange}
      />

      {showRecintoFields ? (
        <RegistroRecintoFields
          clase={draft.recintoClase}
          nombre={draft.recintoNombre}
          grado={draft.recintoResponsableGrado}
          ci={draft.recintoResponsableCi}
          nombres={draft.recintoResponsableNombre}
          apellidos={draft.recintoResponsableApellido}
          saving={saving}
          onClaseChange={onRecintoClaseChange}
          onNombreChange={onRecintoNombreChange}
          onGradoChange={onRecintoResponsableGradoChange}
          onCiChange={onRecintoResponsableCiChange}
          onNombresChange={onRecintoResponsableNombreChange}
          onApellidosChange={onRecintoResponsableApellidoChange}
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
          onGradoChange={onDestinatarioExternoGradoChange}
          onCiChange={onDestinatarioExternoCiChange}
          onNombresChange={onDestinatarioExternoNombreChange}
          onApellidosChange={onDestinatarioExternoApellidoChange}
          onUnidadChange={onDestinatarioExternoUnidadDestinoChange}
        />
      ) : null}

      {canIncludeFueraDeHoja ? (
        <label className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
          <input
            type="checkbox"
            checked={draft.incluirFueraDeHoja}
            disabled={saving}
            onChange={onToggleIncluirFueraDeHoja}
            className="mt-0.5"
          />
          <span>Incluir equipos fuera de hoja de entrega (no visibles en la hoja estándar).</span>
        </label>
      ) : null}

      {showPersonalDestinatarios ? (
        <RegistroPersonalSelector
          personal={personalFiltrado}
          mandos={oficialesSuboficiales}
          selectedCis={selectedCis}
          query={destinatarioSearch}
          saving={saving}
          onQueryChange={onQueryChange}
          onToggle={onToggleDestinatario}
          onSelectAll={onSelectAllDestinatarios}
          onClear={onClearDestinatarios}
        />
      ) : null}

      <RegistroEquipoFields
        items={draft.equipos}
        catalog={equiposOrdenados}
        includeInactiveItems={includeInactiveItems}
        saving={saving}
        onItemChange={onItemChange}
        onRemoveEquipo={onRemoveEquipo}
      />

      <RegistroEditorActions
        saving={saving}
        isRectificacion={isRectificacion}
        canPrintReceipt={canPrintReceipt}
        onAddItem={onAddItem}
        onSubmit={onSubmit}
        onSubmitAndPrint={onSubmitAndPrint}
      />
      <ConfirmDialogModal
        dialog={
          guard.confirming
            ? {
                title: "Descartar cambios sin guardar",
                message: "Hay cambios sin guardar en este movimiento. ¿Quieres descartarlos?",
                confirmText: "Descartar cambios",
                cancelText: "Seguir editando",
                tone: "danger",
                onConfirm: guard.discard,
              }
            : null
        }
        busy={saving}
        onClose={guard.cancel}
        onConfirm={guard.discard}
      />
    </OperationalDialog>
  );
}
