import type { Dispatch, SetStateAction } from "react";
import type { DestinatarioOption } from "@/app/components/shared/DestinatarioSearchSelect";
import type { PrestamoEditDraft } from "./PrestamoEditDraft";

export interface PrestamoEditDialogProps {
  draft: PrestamoEditDraft;
  destinatarioOptions: DestinatarioOption[];
  maxDate: string;
  saving: boolean;
  error: string | null;
  setDraft: Dispatch<SetStateAction<PrestamoEditDraft | null>>;
  onClose: () => void;
  onSubmit: () => void;
}
