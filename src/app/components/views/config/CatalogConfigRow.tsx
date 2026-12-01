import type { ReactNode } from "react";
import { SmallActionButton } from "@/app/components/shared";
import { Input } from "@/components/ui/Input";

type CatalogConfigRowProps = {
  editing: boolean;
  editor: ReactNode;
  children: ReactNode;
  actions?: { onEdit: () => void; onDelete: () => void };
  onSave: () => void;
  onCancel: () => void;
};

export function CatalogConfigRow({
  editing,
  editor,
  children,
  actions,
  onSave,
  onCancel,
}: CatalogConfigRowProps) {
  return (
    <div className="min-w-0 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle p-3">
      {editing ? (
        <div className="flex flex-col gap-2 lg:flex-row lg:items-end">
          <div className="min-w-0 flex-1">{editor}</div>
          <div className="flex flex-wrap gap-2">
            <SmallActionButton text="Ok" tone="ok" onClick={onSave} />
            <SmallActionButton text="Cancelar" tone="neutral" onClick={onCancel} />
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div className="min-w-0">{children}</div>
          {actions ? (
            <div className="flex flex-wrap gap-2">
              <SmallActionButton text="Editar" tone="edit" onClick={actions.onEdit} />
              <SmallActionButton text="Borrar" tone="delete" onClick={actions.onDelete} />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

export function CatalogOrdenField({
  value,
  onChange,
}: {
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block min-w-0">
      <span className="text-ui-aux font-semibold text-military-deep">Orden</span>
      <Input
        type="number"
        min="1"
        value={value}
        onChange={(event) => onChange(event.target.value)}
      />
    </label>
  );
}
