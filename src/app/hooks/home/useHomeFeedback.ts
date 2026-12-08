import { useCallback, useState } from "react";
import type { ConfirmDialogState } from "@/types/views";
import { useStatusToast } from "./useStatusToast";

type ConfirmationOptions = Omit<ConfirmDialogState, "cancelText" | "tone"> &
  Partial<Pick<ConfirmDialogState, "cancelText" | "tone">>;

export function useHomeFeedback(statusToast: Parameters<typeof useStatusToast>[0]) {
  useStatusToast(statusToast);
  const [confirmDialog, setConfirmDialog] = useState<ConfirmDialogState | null>(null);
  const [confirmDialogBusy, setConfirmDialogBusy] = useState(false);

  const openConfirmDialog = useCallback((options: ConfirmationOptions) => {
    setConfirmDialog({
      title: options.title,
      message: options.message,
      confirmText: options.confirmText,
      cancelText: options.cancelText ?? "Cancelar",
      tone: options.tone ?? "danger",
      onConfirm: options.onConfirm,
    });
  }, []);

  const closeConfirmDialog = useCallback(() => {
    if (confirmDialogBusy) return;
    setConfirmDialog(null);
  }, [confirmDialogBusy]);

  async function confirmDialogAccept() {
    if (!confirmDialog) return;
    setConfirmDialogBusy(true);
    try {
      await confirmDialog.onConfirm();
      setConfirmDialog(null);
    } finally {
      setConfirmDialogBusy(false);
    }
  }

  const resetConfirmDialog = useCallback(() => {
    setConfirmDialog(null);
    setConfirmDialogBusy(false);
  }, []);

  return {
    confirmDialog,
    confirmDialogBusy,
    openConfirmDialog,
    closeConfirmDialog,
    confirmDialogAccept,
    resetConfirmDialog,
  };
}
