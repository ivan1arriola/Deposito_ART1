"use client";

import { ROLE_OPTIONS, type Role } from "@/types/entities";
import type { UserRoleDialogState } from "@/app/types/home";
import { UserEditDialog } from "./UserEditDialog";

type UserRoleModalProps = {
  dialog: UserRoleDialogState | null;
  saving: boolean;
  roleLabel: (role: Role | null | undefined) => string;
  roleDescription: (role: Role) => string;
  roleScope: (role: Role) => string;
  onRoleChange: (role: Role) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function UserRoleModal({
  dialog,
  saving,
  roleLabel,
  roleDescription,
  roleScope,
  onRoleChange,
  onClose,
  onSubmit,
}: UserRoleModalProps) {
  if (!dialog) return null;

  return (
    <UserEditDialog
      title="Cambiar rol de usuario"
      description={`Usuario: ${dialog.username}`}
      saving={saving}
      canSubmit={dialog.nextRole !== dialog.currentRole}
      submitLabel="Guardar rol"
      onClose={onClose}
      onSubmit={onSubmit}
    >
      <p className="mt-1 text-sm text-military-muted">
        {`Rol actual: ${roleLabel(dialog.currentRole)}`}
      </p>
      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
        {ROLE_OPTIONS.map((role) => {
          const selected = dialog.nextRole === role;
          return (
            <button
              key={role}
              type="button"
              aria-pressed={selected}
              onClick={() => onRoleChange(role)}
              className={`min-h-11 rounded-[var(--radius-sm)] border border-[var(--military-600)] p-3 text-left focus-visible:outline-2 focus-visible:outline-military-deep ${
                selected
                  ? "bg-military-action text-white"
                  : "bg-military-surface text-military-deep hover:bg-military-subtle"
              }`}
            >
              <p className="text-base font-semibold">{roleLabel(role)}</p>
              <p className="mt-1 text-sm">{roleDescription(role)}</p>
              <p className="mt-2 text-sm">{roleScope(role)}</p>
            </button>
          );
        })}
      </div>
    </UserEditDialog>
  );
}
