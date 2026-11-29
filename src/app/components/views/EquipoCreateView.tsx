"use client";

import { Button } from "@/components/ui/Button";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import { CatalogCreateLayout } from "@/components/forms/CatalogCreateLayout";
import { Select } from "@/components/ui/Select";

import type { FormEvent } from "react";
import { LoadingInline } from "@/app/components/shared";
import type { EquipoTipo } from "@/types/entities";
import type { EquipoForm } from "@/types/forms";

type EquipoCreateViewProps = {
  form: EquipoForm;
  tiposEquipo: EquipoTipo[];
  saving: boolean;
  onBack: () => void;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onChange: (
    key: keyof Pick<EquipoForm, "nombre" | "tipo" | "activo">,
    value: string | boolean
  ) => void;
};

export function EquipoCreateView({
  form,
  tiposEquipo,
  saving,
  onBack,
  onSubmit,
  onChange,
}: EquipoCreateViewProps) {
  return (
    <CatalogCreateLayout
      title="Registrar equipo"
      description="Crea un equipo operativo y define si aparece en la hoja de entrega."
      saving={saving}
      onBack={onBack}
      onSubmit={onSubmit}
      actionDescription="El equipo quedará disponible enseguida para configuración, stock y movimientos."
      action={
        <Button type="submit" busy={saving} disabled={form.nombre.trim() === ""} className="w-full">
          {saving ? (
            <LoadingInline label="Creando..." size="xs" tone="light" />
          ) : (
            "Registrar equipo"
          )}
        </Button>
      }
    >
      <FormField label="Nombre del equipo *">
        <Input
          value={form.nombre}
          onChange={(event) => onChange("nombre", event.target.value)}
          placeholder="Nuevo equipo"
        />
      </FormField>
      <FormField label="Tipo de equipo *">
        <Select value={form.tipo} onChange={(event) => onChange("tipo", event.target.value)}>
          {tiposEquipo.map((tipo) => (
            <option key={`equipo-tipo-${tipo.clave}`} value={tipo.clave}>
              {tipo.nombre}
            </option>
          ))}
        </Select>
      </FormField>
      <label className="flex min-h-11 items-center gap-2 text-base text-military-deep">
        <input
          type="checkbox"
          checked={form.activo}
          onChange={(event) => onChange("activo", event.target.checked)}
          className="h-5 w-5 accent-military-action"
        />
        <span>Aparece en Hoja de Entrega</span>
      </label>
    </CatalogCreateLayout>
  );
}
