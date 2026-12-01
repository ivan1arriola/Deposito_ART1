"use client";

import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { CatalogCreateLayout } from "@/components/forms/CatalogCreateLayout";
import { Select } from "@/components/ui/Select";

import type { TipoArticulo } from "@/types/entities";

type ArticuloCreateViewProps = {
  nombre: string;
  tipo: TipoArticulo;
  saving: boolean;
  onBack: () => void;
  onCreate: () => void;
  onNombreChange: (value: string) => void;
  onTipoChange: (value: TipoArticulo) => void;
};

const TIPO_OPTIONS: Array<{ value: TipoArticulo; label: string }> = [
  { value: "OFICINA", label: "Oficina" },
  { value: "LIMPIEZA", label: "Limpieza" },
];

export function ArticuloCreateView({
  nombre,
  tipo,
  saving,
  onBack,
  onCreate,
  onNombreChange,
  onTipoChange,
}: ArticuloCreateViewProps) {
  return (
    <CatalogCreateLayout
      title="Registrar artículo"
      description="Agrega un artículo auxiliar y clasifícalo como material de oficina o de limpieza."
      saving={saving}
      onBack={onBack}
      actionDescription="El artículo queda disponible enseguida dentro del catálogo administrativo."
      action={
        <Button onClick={onCreate} busy={saving} disabled={nombre.trim() === ""} className="w-full">
          {saving ? "Creando..." : "Registrar artículo"}
        </Button>
      }
    >
      <FormField label="Nombre del artículo *">
        <Input
          value={nombre}
          onChange={(event) => onNombreChange(event.target.value)}
          placeholder="Ej: Resma A4"
        />
      </FormField>
      <FormField label="Tipo *">
        <Select value={tipo} onChange={(event) => onTipoChange(event.target.value as TipoArticulo)}>
          {TIPO_OPTIONS.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </Select>
      </FormField>
    </CatalogCreateLayout>
  );
}
