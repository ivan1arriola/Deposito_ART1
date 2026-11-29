import type { DestinatarioOption } from "@/app/components/shared/DestinatarioSearchSelect";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";
import type { PrestamoExternalFieldsProps } from "./PrestamoExternalFieldsProps";

export interface PrestamoEditRecipientFieldsProps {
  draft: PrestamoEditDraft;
  destinatarioOptions: DestinatarioOption[];
  saving: boolean;
  onClassChange: (value: PrestamoEditDraft["clasePrestamo"]) => void;
  onTypeChange: (value: PrestamoEditDraft["destinatarioTipo"]) => void;
  onCiChange: (value: string) => void;
  onExternalChange: PrestamoExternalFieldsProps["onChange"];
}
