import type { ReactNode } from "react";

export interface OperationalDialogProps {
  children: ReactNode;
  description: string;
  onClose: () => void;
  size?: "md" | "lg" | "xl";
  busy?: boolean;
  closeOnBackdrop?: boolean;
  closeOnEscape?: boolean;
}
