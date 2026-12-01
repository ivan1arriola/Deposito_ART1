"use client";

import { useRef } from "react";
import { consumePendingMenuTrigger } from "@/components/ui/DropdownMenu";
import type { ConfirmDialogState } from "@/types/views";
import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";

type ConfirmDialogModalProps = {
  dialog: ConfirmDialogState | null;
  busy: boolean;
  onClose: () => void;
  onConfirm: () => void;
};

export function ConfirmDialogModal({ dialog, busy, onClose, onConfirm }: ConfirmDialogModalProps) {
  const cancelButtonRef = useRef<HTMLButtonElement>(null);
  const returnFocusRef = useRef<HTMLElement | null>(null);

  if (!dialog) return null;
  const isDestructive = dialog.tone === "danger";

  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose();
      }}
    >
      <DialogContent
        variant="confirmation"
        role="alertdialog"
        onOpenAutoFocus={(event) => {
          returnFocusRef.current = consumePendingMenuTrigger();
          if (cancelButtonRef.current && !cancelButtonRef.current.disabled) {
            event.preventDefault();
            cancelButtonRef.current.focus();
          }
        }}
        onCloseAutoFocus={(event) => {
          const target = returnFocusRef.current;
          returnFocusRef.current = null;
          if (target?.isConnected) {
            event.preventDefault();
            target.focus();
          }
        }}
        onEscapeKeyDown={(event) => {
          if (busy) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (busy) event.preventDefault();
        }}
      >
        <DialogTitle className="text-xl font-semibold">{dialog.title}</DialogTitle>
        <DialogDescription asChild>
          <div className="mt-2 max-h-[48vh] overflow-y-auto text-base text-military-deep">
            {dialog.message}
          </div>
        </DialogDescription>
        {isDestructive ? (
          <p className="mt-2 rounded-[var(--radius-sm)] border border-status-error bg-status-error-soft p-2 text-sm font-semibold text-status-error">
            {dialog.warning ?? "Advertencia: esta acción es irreversible y no se puede deshacer."}
          </p>
        ) : null}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button ref={cancelButtonRef} variant="secondary" onClick={onClose} disabled={busy}>
            {dialog.cancelText}
          </Button>
          <Button
            variant={isDestructive ? "danger" : "primary"}
            onClick={onConfirm}
            disabled={busy}
          >
            {busy ? (
              <LoadingInline label="Procesando..." size="xs" tone="light" />
            ) : (
              dialog.confirmText
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
