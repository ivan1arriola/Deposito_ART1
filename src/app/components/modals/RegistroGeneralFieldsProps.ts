import type { RegistroDraft } from "@/types/forms";

export interface RegistroGeneralFieldsProps {
  tipo: RegistroDraft["tipo"];
  destinatarioTipo: RegistroDraft["destinatarioTipo"];
  fecha: string;
  comentarios: string;
  maxFechaIngreso: string;
  isRectificacion: boolean;
  saving: boolean;
  onDestinatarioTipoChange: (value: RegistroDraft["destinatarioTipo"]) => void;
  onDateChange: (value: string) => void;
  onComentariosChange: (value: string) => void;
}
