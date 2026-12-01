"use client";

import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import type { UserEditDialogProps } from "./UserEditDialogProps";

export function UserEditDialog({
  title,
  description,
  saving,
  canSubmit,
  submitLabel,
  savingLabel = "Guardando...",
  onClose,
  onSubmit,
  children,
}: UserEditDialogProps) {
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !saving) onClose();
      }}
    >
      <DialogContent
        variant="operational"
        onEscapeKeyDown={(event) => {
          if (saving) event.preventDefault();
        }}
        onInteractOutside={(event) => {
          if (saving) event.preventDefault();
        }}
      >
        <DialogTitle className="text-xl font-semibold">{title}</DialogTitle>
        <DialogDescription className="mt-1 text-base text-military-muted">
          {description}
        </DialogDescription>
        {children}
        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button onClick={onSubmit} disabled={saving || !canSubmit}>
            {saving ? <LoadingInline label={savingLabel} size="xs" tone="light" /> : submitLabel}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
