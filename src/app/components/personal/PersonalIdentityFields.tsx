"use client";

import { useId } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { PersonalIdentityFieldsProps } from "./PersonalIdentityFieldsProps";

const invalidClass = "aria-invalid:border-status-error aria-invalid:bg-status-error-soft";

export function PersonalIdentityFields({
  values,
  ciPlaceholder,
  ciHasError,
  phoneValid,
  duplicateMessage,
  disableCi = false,
  onChange,
}: PersonalIdentityFieldsProps) {
  const id = useId();
  const ciId = `${id}-ci`;
  const phoneId = `${id}-phone`;
  const changeCi = (value: string) => onChange("ci", value.replace(/\D+/g, ""));

  return (
    <fieldset className="rounded-[var(--radius-md)] border border-military-border bg-military-surface p-4">
      <legend className="px-1 text-base font-semibold text-military-deep">Identidad</legend>
      <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <div className="sm:col-span-2 xl:col-span-4">
          <label htmlFor={ciId} className="block text-base font-semibold text-military-deep">
            Cédula de identidad *
          </label>
          <Input
            id={ciId}
            value={values.ci}
            onChange={(event) => changeCi(event.target.value)}
            onPaste={(event) => {
              event.preventDefault();
              changeCi(event.clipboardData.getData("text"));
            }}
            onKeyDown={(event) => {
              if (event.key === "." || event.key === "-") {
                event.preventDefault();
              }
            }}
            placeholder={ciPlaceholder}
            inputMode="numeric"
            pattern="[0-9]*"
            maxLength={8}
            disabled={disableCi}
            aria-invalid={ciHasError}
            aria-describedby={`${ciId}-help`}
            className={invalidClass}
          />
          <p
            id={`${ciId}-help`}
            className={
              duplicateMessage ? "mt-1 text-sm text-status-error" : "mt-1 text-sm text-military-muted"
            }
          >
            {duplicateMessage || "Sin puntos ni guion."}
          </p>
        </div>

        <FormField label="Primer apellido *">
          <Input
            value={values.apellido1}
            onChange={(event) => onChange("apellido1", event.target.value)}
            placeholder="Primer apellido"
          />
        </FormField>

        <FormField label="Segundo apellido">
          <Input
            value={values.apellido2}
            onChange={(event) => onChange("apellido2", event.target.value)}
            placeholder="Segundo apellido"
          />
        </FormField>

        <FormField label="Nombre 1 *">
          <Input
            value={values.nombre1}
            onChange={(event) => onChange("nombre1", event.target.value)}
            placeholder="Primer nombre"
          />
        </FormField>

        <FormField label="Nombre 2">
          <Input
            value={values.nombre2}
            onChange={(event) => onChange("nombre2", event.target.value)}
            placeholder="Segundo nombre"
          />
        </FormField>

        <div className="sm:col-span-2 xl:col-span-4">
          <label htmlFor={phoneId} className="block text-base font-semibold text-military-deep">
            Celular de contacto
          </label>
          <Input
            id={phoneId}
            value={values.telefonoContacto}
            onChange={(event) => onChange("telefonoContacto", event.target.value)}
            placeholder="099123456 o +59899123456"
            inputMode="tel"
            aria-invalid={!phoneValid}
            aria-describedby={`${phoneId}-help`}
            className={invalidClass}
          />
          <p
            id={`${phoneId}-help`}
            className={
              phoneValid ? "mt-1 text-sm text-military-muted" : "mt-1 text-sm text-status-error"
            }
          >
            {phoneValid
              ? "Opcional. Se guarda normalizado como celular uruguayo."
              : "Ingresa un celular uruguayo válido."}
          </p>
        </div>
      </div>
    </fieldset>
  );
}
