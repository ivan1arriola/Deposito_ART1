"use client";

import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { CatalogCreateLayout } from "@/components/forms/CatalogCreateLayout";

type RangoCreateViewProps = {
  abreviacion: string;
  nombreCompleto: string;
  orden: string;
  saving: boolean;
  suggestedOrder: number;
  onBack: () => void;
  onCreate: () => void;
  onAbreviacionChange: (value: string) => void;
  onNombreCompletoChange: (value: string) => void;
  onOrdenChange: (value: string) => void;
};

export function RangoCreateView({
  abreviacion,
  nombreCompleto,
  orden,
  saving,
  suggestedOrder,
  onBack,
  onCreate,
  onAbreviacionChange,
  onNombreCompletoChange,
  onOrdenChange,
}: RangoCreateViewProps) {
  return (
    <CatalogCreateLayout
      title="Registrar grado"
      description="Agrega un nuevo grado para clasificar personal y mantener el orden jerárquico."
      saving={saving}
      onBack={onBack}
      actionDescription="El grado quedará disponible al instante para altas y edición de personal."
      action={
        <Button
          onClick={onCreate}
          busy={saving}
          disabled={abreviacion.trim() === "" || nombreCompleto.trim() === ""}
          className="w-full"
        >
          {saving ? "Creando..." : "Registrar grado"}
        </Button>
      }
    >
      <FormField label="Abreviación *">
        <Input
          value={abreviacion}
          onChange={(event) => onAbreviacionChange(event.target.value)}
          placeholder="Ej: Sgto"
        />
      </FormField>
      <FormField label="Nombre completo *">
        <Input
          value={nombreCompleto}
          onChange={(event) => onNombreCompletoChange(event.target.value)}
          placeholder="Ej: Sargento"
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
