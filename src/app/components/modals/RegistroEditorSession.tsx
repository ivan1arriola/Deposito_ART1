"use client";

import { OperationalDialog } from "./OperationalDialog";
import { RegistroEquipoFields } from "./RegistroEquipoFields";
import { RegistroEditorActions } from "./RegistroEditorActions";
import { RegistroGeneralFields } from "./RegistroGeneralFields";
import { RegistroEditorHeader } from "./RegistroEditorHeader";
import { RegistroEditorRecipientSection } from "./RegistroEditorRecipientSection";
import { deriveRegistroEditorState } from "./deriveRegistroEditorState";
import type { RegistroEditorSessionProps } from "./RegistroEditorSessionProps";
import { ConfirmDialogModal } from "./ConfirmDialog";
import { useRegistroDraftCloseGuard } from "./useRegistroDraftCloseGuard";

export function RegistroEditorSession(props: RegistroEditorSessionProps) {
  const { draft, saving, onClose } = props;
  const guard = useRegistroDraftCloseGuard(draft, saving, onClose);
  const state = deriveRegistroEditorState(draft);

  return (
    <OperationalDialog
      description="Datos y equipos del movimiento"
      onClose={guard.requestClose}
      size="lg"
      busy={saving}
      closeOnBackdrop={false}
    >
      <RegistroEditorHeader
        draft={draft}
        isRectificacion={state.isRectificacion}
        movementLabel={state.movementLabel}
        selectedCount={state.selectedCis.length}
        personaLabel={props.personaLabel}
        saving={saving}
        onClose={guard.requestClose}
      />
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
        maxFechaIngreso={props.maxFechaIngreso}
        isRectificacion={state.isRectificacion}
        saving={saving}
        onDestinatarioTipoChange={props.onDestinatarioTipoChange}
        onDateChange={props.onDateChange}
        onComentariosChange={props.onComentariosChange}
      />
      <RegistroEditorRecipientSection
        {...props}
        selectedCis={state.selectedCis}
        showRecintoFields={state.showRecintoFields}
        showExternoFields={state.showExternoFields}
        canIncludeFueraDeHoja={state.canIncludeFueraDeHoja}
        showPersonalDestinatarios={state.showPersonalDestinatarios}
      />
      <RegistroEquipoFields
        items={draft.equipos}
        catalog={props.equiposOrdenados}
        includeInactiveItems={state.includeInactiveItems}
        saving={saving}
        onItemChange={props.onItemChange}
        onRemoveEquipo={props.onRemoveEquipo}
      />
      <RegistroEditorActions
        saving={saving}
        isRectificacion={state.isRectificacion}
        canPrintReceipt={state.canPrintReceipt}
        onAddItem={props.onAddItem}
        onSubmit={props.onSubmit}
        onSubmitAndPrint={props.onSubmitAndPrint}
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
