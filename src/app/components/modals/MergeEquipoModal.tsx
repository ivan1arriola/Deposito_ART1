"use client";

import { Button } from "@/components/ui/Button";
import { DialogTitle } from "@/components/ui/Dialog";
import { FormField } from "@/components/ui/FormField";
import { Select } from "@/components/ui/Select";
import { OperationalDialog } from "./OperationalDialog";

type MergeEquipoOption = {
  equipoId: string;
  nombre: string;
};

type MergeEquipoModalProps = {
  isOpen: boolean;
  sourceName: string;
  targetEquipoId: string;
  targetOptions: MergeEquipoOption[];
  saving: boolean;
  onTargetChange: (equipoId: string) => void;
  onClose: () => void;
  onSubmit: () => void;
};

export function MergeEquipoModal({
  isOpen,
  sourceName,
  targetEquipoId,
  targetOptions,
  saving,
  onTargetChange,
  onClose,
  onSubmit,
}: MergeEquipoModalProps) {
  if (!isOpen) return null;

  const targetOptionsSorted = [...targetOptions].sort((a, b) =>
    a.nombre.localeCompare(b.nombre, "es", { sensitivity: "base" })
  );
  const canSubmit =
    !saving && sourceName.trim() !== "" && targetEquipoId.trim() !== "" && targetOptions.length > 0;

  return (
    <OperationalDialog
      description="Selecciona el equipo que recibirá los movimientos."
      onClose={onClose}
      busy={saving}
    >
      <DialogTitle className="text-xl font-semibold">Reasignar movimientos de equipo</DialogTitle>
      <p className="mt-2 text-base text-military-deep">
        Se moverán todos los movimientos de <strong>{sourceName}</strong> al equipo que selecciones
        abajo.
      </p>
      <p className="mt-2 text-sm font-semibold text-status-error">
        Acción irreversible: luego se eliminará el equipo original.
      </p>

      <div className="mt-4">
        <FormField label="Equipo destino">
          <Select
            value={targetEquipoId}
            onChange={(event) => onTargetChange(event.target.value)}
            disabled={saving || targetOptions.length === 0}
          >
            <option value="">Seleccionar equipo destino</option>
            {targetOptionsSorted.map((option) => (
              <option key={option.equipoId} value={option.equipoId}>
                {option.nombre}
              </option>
            ))}
          </Select>
        </FormField>
      </div>

      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <Button variant="secondary" onClick={onClose} disabled={saving}>
          Cancelar
        </Button>
        <Button variant="danger" onClick={onSubmit} disabled={!canSubmit}>
          {saving ? "Reasignando..." : "Reasignar y eliminar"}
        </Button>
      </div>
    </OperationalDialog>
  );
}
