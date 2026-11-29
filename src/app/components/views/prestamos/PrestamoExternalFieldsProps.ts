import type { PrestamoDraft } from "@/types/forms";

export interface PrestamoExternalFieldsProps {
  draft: Pick<
    PrestamoDraft,
    | "destinatarioExternoGrado"
    | "destinatarioExternoCi"
    | "destinatarioExternoNombre"
    | "destinatarioExternoApellido"
    | "destinatarioExternoUnidadDestino"
  >;
  saving: boolean;
  detailed?: boolean;
  onChange: (field: keyof PrestamoExternalFieldsProps["draft"], value: string) => void;
}
