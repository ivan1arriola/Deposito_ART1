import type { RegistroDraft } from "@/types/forms";

export interface RegistroEditorHeaderProps {
  draft: Pick<RegistroDraft, "modo" | "registroId" | "ci" | "destinatarioTipo">;
  isRectificacion: boolean;
  movementLabel: string;
  selectedCount: number;
  personaLabel: string | null;
  saving: boolean;
  onClose: () => void;
}
