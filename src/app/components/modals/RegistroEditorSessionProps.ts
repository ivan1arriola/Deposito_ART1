import type { RegistroDraft } from "@/types/forms";
import type { RegistroEditorModalProps } from "./RegistroEditorModalProps";

export interface RegistroEditorSessionProps extends Omit<RegistroEditorModalProps, "draft"> {
  draft: RegistroDraft;
  destinatarioSearch: string;
  onQueryChange: (value: string) => void;
}
