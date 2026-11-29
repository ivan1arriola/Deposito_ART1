import type { DestinatarioOption } from "@/app/components/shared/DestinatarioSearchSelect";
import type { PrestamoDraft } from "@/types/forms";
import type { PrestamoExternalFieldsProps } from "./PrestamoExternalFieldsProps";

export interface PrestamoRecipientFieldsProps {
  draft: Pick<
    PrestamoDraft,
    "clasePrestamo" | "destinatarioTipo" | "destinatarioCi" | "actuanteCi"
  > &
    PrestamoExternalFieldsProps["draft"];
  destinatarioOptions: DestinatarioOption[];
  actuanteOptions: DestinatarioOption[];
  saving: boolean;
  detailed?: boolean;
  onChange: (field: keyof PrestamoRecipientFieldsProps["draft"], value: string) => void;
}
