"use client";

import type { UserPasswordDialogState } from "@/app/types/home";
import { UserEditDialog } from "./UserEditDialog";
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
    <UserEditDialog
      title="Cambiar contraseña de usuario"
      description={`Usuario: ${dialog.username}`}
      saving={saving}
      canSubmit={dialog.newPassword.trim() !== "" && dialog.confirmPassword.trim() !== ""}
      submitLabel="Guardar contraseña"
      onClose={onClose}
      onSubmit={onSubmit}
    >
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
    </UserEditDialog>
  );
}
