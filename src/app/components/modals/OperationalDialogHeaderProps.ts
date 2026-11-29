import type { ReactNode } from "react";

export interface OperationalDialogHeaderProps {
  title: string;
  children?: ReactNode;
  onClose: () => void;
  busy?: boolean;
}
