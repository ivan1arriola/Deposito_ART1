"use client";

import { useId } from "react";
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

  return (
    <div className="sm:col-span-2 xl:col-span-4">
      <label htmlFor={ciId} className="block text-base font-semibold text-military-deep">
        Cédula de identidad *
      </label>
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
        className="aria-invalid:border-status-error aria-invalid:bg-status-error-soft"
      />
      <p
        id={`${ciId}-help`}
        className={
          duplicateMessage
            ? "mt-1 text-sm text-status-error"
            : "mt-1 text-sm text-military-muted"
        }
      >
        {duplicateMessage || "Sin puntos ni guion."}
      </p>
    </div>
  );
}
