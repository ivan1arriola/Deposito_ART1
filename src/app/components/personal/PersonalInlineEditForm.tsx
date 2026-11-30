"use client";

import { useId } from "react";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { fieldControlClass } from "@/components/ui/field-control.styles";
import { DateTextInput } from "@/app/components/shared/DateTextInput";
import { TALLA_KEYS, TALLA_LABELS, type TallaKey } from "@/lib/tallas";
import { rangoLabel } from "@/lib/formatters";
import { isValidUruguayanMobileNumber } from "@/lib/uruguayan-phone";
import type { Bateria, Rango } from "@/types/entities";
import type { PersonalForm } from "@/types/forms";

type PersonalInlineEditFormProps = {
  editPersonal: PersonalForm;
  rangos: Rango[];
  baterias: Bateria[];
  tallaOptionsByKey: Record<TallaKey, string[]>;
  maxFechaIngreso: string;
  onChange: (field: keyof PersonalForm, value: string | boolean) => void;
  onSave: () => void;
};

export function PersonalInlineEditForm({
  editPersonal,
  rangos,
  baterias,
  tallaOptionsByKey,
  maxFechaIngreso,
  onChange,
  onSave,
}: PersonalInlineEditFormProps) {
  const phoneId = useId();
  const telefonoContactoLooksValid =
    editPersonal.telefonoContacto.trim() === "" ||
    isValidUruguayanMobileNumber(editPersonal.telefonoContacto);
  const fechaActualLabel = editPersonal.esReingreso ? "Fecha Re-ingreso *" : "Fecha Ingreso";

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <label className="block">
        <span className="block text-ui-base font-semibold text-military-deep">
          Primer apellido *
        </span>
        <Input
          value={editPersonal.apellido1}
          onChange={(event) => onChange("apellido1", event.target.value)}
          placeholder="Apellido 1"
        />
      </label>
      <label className="block">
        <span className="block text-ui-base font-semibold text-military-deep">
          Segundo apellido
        </span>
        <Input
          value={editPersonal.apellido2}
          onChange={(event) => onChange("apellido2", event.target.value)}
          placeholder="Apellido 2"
        />
      </label>
      <label className="block">
        <span className="block text-ui-base font-semibold text-military-deep">Primer nombre *</span>
        <Input
          value={editPersonal.nombre1}
          onChange={(event) => onChange("nombre1", event.target.value)}
          placeholder="Nombre 1"
        />
      </label>
      <label className="block">
        <span className="block text-ui-base font-semibold text-military-deep">Segundo nombre</span>
        <Input
          value={editPersonal.nombre2}
          onChange={(event) => onChange("nombre2", event.target.value)}
          placeholder="Nombre 2"
        />
      </label>
      <div className="sm:col-span-2 lg:col-span-2">
        <label htmlFor={phoneId} className="block text-ui-base font-semibold text-military-deep">
          Celular de contacto
        </label>
        <Input
          id={phoneId}
          value={editPersonal.telefonoContacto}
          onChange={(event) => onChange("telefonoContacto", event.target.value)}
          placeholder="Celular de contacto"
          inputMode="tel"
          aria-invalid={!telefonoContactoLooksValid}
          aria-describedby={`${phoneId}-hint`}
        />
        <p
          id={`${phoneId}-hint`}
          className={`mt-1 text-ui-aux ${telefonoContactoLooksValid ? "text-military-muted" : "text-status-error"}`}
        >
          {telefonoContactoLooksValid
            ? "Opcional. Formato uruguayo."
            : "Ingresa un celular uruguayo válido."}
        </p>
      </div>
      <div className="flex items-end sm:col-span-2 lg:col-span-1">
        <label className="flex min-h-11 w-full cursor-pointer items-center gap-2 rounded-[var(--radius-sm)] border border-military-control-border bg-military-subtle px-3 py-2 text-ui-base">
          <Checkbox
            checked={editPersonal.esReingreso}
            onChange={(event) => onChange("esReingreso", event.target.checked)}
          />
          <span className="font-semibold text-military-deep">Es reingreso</span>
        </label>
      </div>
      <label className="block">
        <span className="block text-ui-base font-semibold text-military-deep">
          {fechaActualLabel}
        </span>
        <DateTextInput
          value={editPersonal.fechaIngreso}
          onChange={(value) => onChange("fechaIngreso", value)}
          className={fieldControlClass}
          ariaLabel={`${fechaActualLabel}. Formato ${maxFechaIngreso}`}
        />
      </label>
      {editPersonal.esReingreso ? (
        <label className="block">
          <span className="block text-ui-base font-semibold text-military-deep">
            Fecha Ingreso original
          </span>
          <DateTextInput
            value={editPersonal.fechaIngresoOriginal}
            onChange={(value) => onChange("fechaIngresoOriginal", value)}
            placeholder="DD/MM/AAAA"
            className={fieldControlClass}
            ariaLabel="Fecha Ingreso original"
          />
        </label>
      ) : null}
      <label className="block sm:col-span-1">
        <span className="block text-ui-base font-semibold text-military-deep">Grado *</span>
        <Select
          value={editPersonal.rangoId}
          onChange={(event) => onChange("rangoId", event.target.value)}
        >
          {rangos.map((rango) => (
            <option key={rango.rangoId} value={rango.rangoId}>
              {rangoLabel(rango)}
            </option>
          ))}
        </Select>
      </label>
      <label className="block sm:col-span-1">
        <span className="block text-ui-base font-semibold text-military-deep">Batería</span>
        <Select
          value={editPersonal.bateriaId}
          onChange={(event) => onChange("bateriaId", event.target.value)}
        >
          <option value="">Sin batería (pendiente)</option>
          {baterias.map((bateria) => (
            <option key={bateria.bateriaId} value={bateria.bateriaId}>
              {bateria.nombre}
            </option>
          ))}
        </Select>
      </label>
      <PersonalSizeFields
        editPersonal={editPersonal}
        tallaOptionsByKey={tallaOptionsByKey}
        onChange={onChange}
      />
      <Button onClick={onSave} className="sm:col-span-2 lg:col-span-1">
        Guardar cambios
      </Button>
    </div>
  );
}

function PersonalSizeFields({
  editPersonal,
  tallaOptionsByKey,
  onChange,
}: Pick<PersonalInlineEditFormProps, "editPersonal" | "tallaOptionsByKey" | "onChange">) {
  return (
    <>
      {TALLA_KEYS.map((key) => (
        <label
          key={`edit-${key}`}
          className="rounded-[var(--radius-md)] border border-military-border bg-military-subtle p-3"
        >
          <span className="block text-ui-base font-semibold text-military-deep">{`Talla ${TALLA_LABELS[key]}`}</span>
          <Select value={editPersonal[key]} onChange={(event) => onChange(key, event.target.value)}>
            <option value="">Seleccionar</option>
            {tallaOptionsByKey[key].map((option) => (
              <option key={`edit-${key}-${option}`} value={option}>
                {option}
              </option>
            ))}
          </Select>
        </label>
      ))}
    </>
  );
}
