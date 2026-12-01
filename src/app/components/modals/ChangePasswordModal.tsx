"use client";

import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { UserEditDialog } from "./UserEditDialog";
import type { ChangePasswordModalProps } from "./ChangePasswordModalProps";

export function ChangePasswordModal({
  isOpen,
  currentPassword,
  newPassword,
  confirmPassword,
  loading,
  onCurrentPasswordChange,
  onNewPasswordChange,
  onConfirmPasswordChange,
  onClose,
  onSubmit,
}: ChangePasswordModalProps) {
  if (!isOpen) return null;

  return (
    <UserEditDialog
      title="Cambiar contraseña"
      description="Ingresa tu contraseña actual y la nueva contraseña."
      saving={loading}
      canSubmit
      submitLabel="Guardar"
      savingLabel="Procesando..."
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="mt-4 space-y-3">
        <FormField label="Contraseña actual">
          <Input
            value={currentPassword}
            onChange={(event) => onCurrentPasswordChange(event.target.value)}
            placeholder="Contraseña actual"
            type="password"
            autoComplete="current-password"
          />
        </FormField>
        <FormField label="Nueva contraseña">
          <Input
            value={newPassword}
            onChange={(event) => onNewPasswordChange(event.target.value)}
            placeholder="Nueva contraseña"
            type="password"
            autoComplete="new-password"
          />
        </FormField>
        <FormField label="Confirmar contraseña">
          <Input
            value={confirmPassword}
            onChange={(event) => onConfirmPasswordChange(event.target.value)}
            placeholder="Confirmar contraseña"
            type="password"
            autoComplete="new-password"
          />
        </FormField>
      </div>
    </UserEditDialog>
  );
}
