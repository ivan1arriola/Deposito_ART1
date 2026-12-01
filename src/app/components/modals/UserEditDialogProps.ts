import type { ReactNode } from "react";

export interface UserEditDialogProps {
  title: string;
  description: string;
  saving: boolean;
  canSubmit: boolean;
  submitLabel: string;
  savingLabel?: string;
  onClose: () => void;
  onSubmit: () => void;
  children: ReactNode;
}
