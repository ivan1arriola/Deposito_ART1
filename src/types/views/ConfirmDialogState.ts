import type { ReactNode } from "react";

export type ConfirmDialogState = {
  title: string;
  message: ReactNode;
  confirmText: string;
  cancelText: string;
  tone: "danger" | "neutral";
  /** Aviso bajo el mensaje en tono "danger"; si se omite, se usa el de irreversibilidad. */
  warning?: ReactNode;
  onConfirm: () => Promise<void> | void;
};
