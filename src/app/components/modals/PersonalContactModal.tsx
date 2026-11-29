"use client";

import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { UserEditDialog } from "./UserEditDialog";
import type { PersonalContactModalProps } from "./PersonalContactModalProps";

export function PersonalContactModal({
  isOpen,
  telefonoContacto,
  mailReferencia,
  saving,
  onTelefonoContactoChange,
  onMailReferenciaChange,
  onClose,
  onSubmit,
}: PersonalContactModalProps) {
  if (!isOpen) return null;

  return (
    <UserEditDialog
      title="Actualizar contacto"
      description="Puedes registrar o actualizar tu celular y correo electrónico."
      saving={saving}
      canSubmit
      submitLabel="Guardar"
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="mt-4 space-y-3">
        <FormField label="Celular">
          <Input
            value={telefonoContacto}
            onChange={(event) => onTelefonoContactoChange(event.target.value)}
            placeholder="Celular (ej: 099123456)"
            inputMode="tel"
            autoComplete="tel"
          />
        </FormField>
        <FormField label="Correo electrónico">
          <Input
            value={mailReferencia}
            onChange={(event) => onMailReferenciaChange(event.target.value)}
            placeholder="Correo electrónico"
            inputMode="email"
            autoComplete="email"
          />
        </FormField>
      </div>
    </UserEditDialog>
  );
}
