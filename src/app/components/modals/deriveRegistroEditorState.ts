import type { RegistroDraft } from "@/types/forms";

export function deriveRegistroEditorState(
  draft: Pick<
    RegistroDraft,
    "modo" | "tipo" | "ci" | "ciList" | "destinatarioTipo" | "incluirFueraDeHoja"
  >
) {
  const isRectificacion = draft.modo === "rectificar";
  const movementLabel =
    draft.tipo === "ENTREGA"
      ? "Entrega"
      : draft.tipo === "DEVOLUCION"
        ? "Devolución"
        : "Asignación";
  const selectedCis =
    draft.ciList.length > 0
      ? Array.from(new Set(draft.ciList))
      : draft.ci.trim() !== ""
        ? [draft.ci.trim()]
        : [];
  const canIncludeFueraDeHoja =
    draft.tipo === "ASIGNACION" || (draft.modo === "crear" && draft.tipo === "ENTREGA");
  const includeInactiveItems =
    draft.tipo === "ASIGNACION" || (canIncludeFueraDeHoja && draft.incluirFueraDeHoja);
  const showPersonalDestinatarios = !isRectificacion && draft.destinatarioTipo === "PERSONAL";
  const showRecintoFields = draft.destinatarioTipo === "RECINTO";
  const showExternoFields = draft.destinatarioTipo === "EXTERNO";
  const canPrintReceipt =
    draft.destinatarioTipo === "RECINTO" ||
    draft.destinatarioTipo === "EXTERNO" ||
    (draft.modo === "crear" &&
      draft.tipo === "ASIGNACION" &&
      draft.destinatarioTipo === "PERSONAL" &&
      selectedCis.length === 1);

  return {
    isRectificacion,
    movementLabel,
    selectedCis,
    canIncludeFueraDeHoja,
    includeInactiveItems,
    showPersonalDestinatarios,
    showRecintoFields,
    showExternoFields,
    canPrintReceipt,
  };
}
