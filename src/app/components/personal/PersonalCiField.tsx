"use client";

import { useId } from "react";
import { FormField } from "@/components/ui/FormField";
import { Input } from "@/components/ui/Input";
import type { PersonalCiFieldProps } from "./PersonalCiFieldProps";

export function PersonalCiField({
  value,
  placeholder,
  invalid,
  duplicateMessage,
  disabled,
  onChange,
}: PersonalCiFieldProps) {
  const ciId = useId();
  const changeCi = (nextValue: string) => onChange(nextValue.replace(/\D+/g, ""));
  const message =
    duplicateMessage ||
    (invalid && value ? "La cédula ingresada no es válida." : "Sin puntos ni guion.");
  const messageInvalid = Boolean(duplicateMessage || (invalid && value));

  return (
    <div className="sm:col-span-2 xl:col-span-4">
      <FormField
        label="Cédula de identidad *"
        message={{
          id: `${ciId}-help`,
          text: message,
          invalid: messageInvalid,
        }}
      >
        <Input
          id={ciId}
          value={value}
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
          placeholder={placeholder}
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={8}
          disabled={disabled}
          aria-invalid={invalid}
          aria-describedby={`${ciId}-help`}
        />
      </FormField>
    </div>
  );
}
