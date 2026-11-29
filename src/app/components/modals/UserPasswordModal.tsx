"use client";

import type { UserPasswordDialogState } from "@/app/types/home";
import { LoadingInline } from "@/app/components/shared";
import { Button } from "@/components/ui/Button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/Dialog";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";

type UserPasswordModalProps = {
  dialog: UserPasswordDialogState | null;
  saving: boolean;
  onNewPasswordChange: (value: string) => void;
  onConfirmPasswordChange: (value: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function UserPasswordModal({
  dialog,
  saving,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onClose,
  onSubmit,
}: UserPasswordModalProps) {
  if (!dialog) return null;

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
        <DialogTitle className="text-xl font-semibold">Cambiar contraseña de usuario</DialogTitle>
        <DialogDescription className="mt-1 text-base text-military-muted">
          {`Usuario: ${dialog.username}`}
        </DialogDescription>
        <p className="mt-1 text-sm text-military-muted">
          Define una nueva contraseña para la cuenta seleccionada.
        </p>

        <div className="mt-4 space-y-3">
          <FormField label="Nueva contraseña">
            <Input
              value={dialog.newPassword}
              onChange={(event) => onNewPasswordChange(event.target.value)}
              placeholder="Nueva contraseña"
              type="password"
              autoComplete="new-password"
            />
          </FormField>
          <FormField label="Confirmar nueva contraseña">
            <Input
              value={dialog.confirmPassword}
              onChange={(event) => onConfirmPasswordChange(event.target.value)}
              placeholder="Confirmar nueva contraseña"
              type="password"
              autoComplete="new-password"
            />
          </FormField>
        </div>

        <div className="mt-4 flex flex-wrap justify-end gap-2">
          <Button variant="secondary" onClick={onClose} disabled={saving}>
            Cancelar
          </Button>
          <Button
            onClick={onSubmit}
            disabled={
              saving || dialog.newPassword.trim() === "" || dialog.confirmPassword.trim() === ""
            }
          >
            {saving ? (
              <LoadingInline label="Guardando..." size="xs" tone="light" />
            ) : (
              "Guardar contraseña"
            )}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
