"use client";

import type { FormEvent } from "react";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { StateMessage } from "@/components/ui/StateMessage";
import { LoadingInline } from "@/app/components/shared";
import { formatDateTimeForDisplay } from "@/lib/date-helpers";
import type { FirmaConfig } from "@/types/entities";

type FirmaDraft = Omit<FirmaConfig, "updatedAt">;
type FirmaConfigViewProps = {
  config: FirmaConfig | null;
  draft: FirmaDraft;
  loading: boolean;
  saving: boolean;
  error: string | null;
  onChange: (key: keyof FirmaDraft, value: string) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
};

const groups = [
  {
    title: "Datos del Encargado",
    fields: [
      { key: "encargadoRango", label: "Grado", placeholder: "Ej: Sgto." },
      { key: "encargadoNombre", label: "Nombre", placeholder: "Ej: Wilson Lara" },
    ],
  },
  {
    title: "Datos del Oficial",
    fields: [
      { key: "oficialRango", label: "Grado", placeholder: "Ej: -Tte.2º" },
      { key: "oficialNombre", label: "Nombre", placeholder: "Ej: Gerardo Otero" },
    ],
  },
] as const;

export function FirmaConfigView({
  config,
  draft,
  loading,
  saving,
  error,
  onChange,
  onSave,
}: FirmaConfigViewProps) {
  return (
    <section className="mt-6 grid grid-cols-1 gap-4">
      <article className="min-w-0 rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
        <ScreenHeader
          title="Firmas institucionales (solo administrador)"
          description="Esta sección controla los datos de quienes firman la hoja de entrega. Los textos institucionales son fijos."
        />
        <InstitutionalSignatureText />
        {loading ? (
          <LoadingInline label="Cargando configuración de firmas..." className="mt-3" />
        ) : (
          <form onSubmit={onSave} className="mt-3 space-y-4">
            {groups.map((group) => (
              <fieldset key={group.title} className="min-w-0 space-y-2">
                <legend className="text-ui-h4 font-semibold text-military-deep">
                  {group.title}
                </legend>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {group.fields.map((field) => (
                    <label key={field.key} className="block min-w-0">
                      <span className="text-ui-base font-semibold text-military-deep">
                        {field.label}
                      </span>
                      <Input
                        type="text"
                        value={draft[field.key]}
                        onChange={(event) => onChange(field.key, event.target.value)}
                        placeholder={field.placeholder}
                        disabled={saving}
                      />
                    </label>
                  ))}
                </div>
              </fieldset>
            ))}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-ui-aux text-military-muted">
                {config?.updatedAt
                  ? `Última actualización: ${formatDateTimeForDisplay(config.updatedAt)}`
                  : "Sin actualizaciones registradas todavía."}
              </p>
              <Button type="submit" busy={saving}>
                {saving ? "Guardando..." : "Guardar firmas"}
              </Button>
            </div>
            {error ? <StateMessage kind="error">{error}</StateMessage> : null}
          </form>
        )}
      </article>
    </section>
  );
}

function InstitutionalSignatureText() {
  return (
    <div className="mt-3 space-y-2 rounded-[var(--radius-sm)] border border-military-border bg-military-subtle p-3">
      <p className="text-ui-base font-semibold text-military-deep">
        Textos institucionales (fijos):
      </p>
      <p className="text-ui-base text-military-muted">
        • Encargado: El Encargado del Depósito General del Grp. &quot;Brig. Gral. Manuel Oribe&quot;
        de Artillería 105mm No. 1.
      </p>
      <p className="text-ui-base text-military-muted">
        • Oficial: El Oficial de Administración del Grp. &quot;Brig. Gral. Manuel Oribe&quot; de
        Artillería 105mm No. 1.
      </p>
    </div>
  );
}
