import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export function changePrestamoEditClass(
  draft: PrestamoEditDraft,
  clasePrestamo: PrestamoEditDraft["clasePrestamo"]
): PrestamoEditDraft {
  const next = { ...draft, clasePrestamo, destinatarioCi: "" };
  if (clasePrestamo === "EXTERNO") return next;
  return {
    ...next,
    destinatarioExternoGrado: "",
    destinatarioExternoNombre: "",
    destinatarioExternoApellido: "",
    destinatarioExternoCi: "",
    destinatarioExternoUnidadDestino: "",
  };
}
