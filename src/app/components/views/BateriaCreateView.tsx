"use client";

import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { CatalogCreateLayout } from "@/components/forms/CatalogCreateLayout";

type BateriaCreateViewProps = {
  nombre: string;
  orden: string;
  saving: boolean;
  suggestedOrder: number;
  onBack: () => void;
  onCreate: () => void;
  onNombreChange: (value: string) => void;
  onOrdenChange: (value: string) => void;
};

export function BateriaCreateView({
  nombre,
  orden,
  saving,
  suggestedOrder,
  onBack,
  onCreate,
  onNombreChange,
  onOrdenChange,
}: BateriaCreateViewProps) {
  return (
    <CatalogCreateLayout
      title="Registrar batería"
      description="Define una nueva batería y su orden institucional."
      saving={saving}
      onBack={onBack}
      actionDescription="La batería queda disponible para asignar personal apenas se registre."
      action={
        <Button onClick={onCreate} busy={saving} disabled={nombre.trim() === ""} className="w-full">
          {saving ? "Creando..." : "Registrar batería"}
        </Button>
      }
    >
      <FormField label="Nombre de la batería *">
        <Input
          value={nombre}
          onChange={(event) => onNombreChange(event.target.value)}
          placeholder="Nueva batería"
        />
      </FormField>
      <FormField label="Orden">
        <Input
          type="number"
          min={1}
          value={orden}
          onChange={(event) => onOrdenChange(event.target.value)}
          placeholder={String(suggestedOrder)}
        />
      </FormField>
    </CatalogCreateLayout>
  );
}
