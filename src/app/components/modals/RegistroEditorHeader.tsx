import { formatUruguayanCi } from "@/lib/ci";
import { OperationalDialogHeader } from "./OperationalDialogHeader";
import type { RegistroEditorHeaderProps } from "./RegistroEditorHeaderProps";

export function RegistroEditorHeader({
  draft,
  isRectificacion,
  movementLabel,
  selectedCount,
  personaLabel,
  saving,
  onClose,
}: RegistroEditorHeaderProps) {
  return (
    <OperationalDialogHeader
      title={`${isRectificacion ? "Rectificar" : "Registrar"} ${movementLabel}`}
      onClose={onClose}
      busy={saving}
    >
      {isRectificacion ? (
        <p className="text-xs text-stone-600">{`CI: ${formatUruguayanCi(draft.ci)}`}</p>
      ) : null}
      {!isRectificacion && draft.destinatarioTipo === "PERSONAL" ? (
        <p className="text-xs text-stone-600">{`Destinatarios seleccionados: ${selectedCount}`}</p>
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
  );
}
