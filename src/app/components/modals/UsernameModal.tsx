"use client";

import type { ChangeEvent } from "react";
import type { UserProfileDialogState } from "@/app/types/home";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { UserEditDialog } from "./UserEditDialog";
import type { Rango } from "@/types/entities";

type UsernameModalProps = {
  dialog: UserProfileDialogState | null;
  saving: boolean;
  rangoOptions: Rango[];
  onChange: (
    field: keyof Pick<
      UserProfileDialogState,
      "rangoId" | "nombre" | "apellido" | "username" | "mailReferencia"
    >,
    value: string
  ) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function UsernameModal({
  dialog,
  saving,
  rangoOptions,
  onChange,
  onClose,
  onSubmit,
}: UsernameModalProps) {
  if (!dialog) return null;

  const handleRangoChange = (event: ChangeEvent<HTMLSelectElement>) =>
    onChange("rangoId", event.target.value);
  const canSubmit =
    dialog.nombre.trim() !== "" && dialog.apellido.trim() !== "" && dialog.username.trim() !== "";

  return (
    <UserEditDialog
      title={dialog.title}
      description={dialog.description}
      saving={saving}
      canSubmit={canSubmit}
      submitLabel="Guardar usuario"
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        <FormField label="Grado (opcional)">
          <Select value={dialog.rangoId} onChange={handleRangoChange}>
            <option value="">Sin grado</option>
            {rangoOptions.map((rango) => (
              <option key={rango.rangoId} value={String(rango.rangoId)}>
                {`${rango.abreviacion} - ${rango.nombreCompleto}`}
              </option>
            ))}
          </Select>
        </FormField>
        <FormField label="Nombre">
          <Input
            value={dialog.nombre}
            onChange={(event) => onChange("nombre", event.target.value)}
            placeholder="Nombre"
          />
        </FormField>
        <FormField label="Apellido">
          <Input
            value={dialog.apellido}
            onChange={(event) => onChange("apellido", event.target.value)}
            placeholder="Apellido"
          />
        </FormField>
        <FormField label="Usuario">
          <Input
            value={dialog.username}
            onChange={(event) => onChange("username", event.target.value)}
            placeholder="Nombre de usuario"
          />
        </FormField>
        <div className="sm:col-span-2">
          <FormField label="Mail de referencia">
            <Input
              value={dialog.mailReferencia}
              onChange={(event) => onChange("mailReferencia", event.target.value)}
              placeholder="Mail de referencia (opcional)"
            />
          </FormField>
        </div>
      </div>
    </UserEditDialog>
  );
}
