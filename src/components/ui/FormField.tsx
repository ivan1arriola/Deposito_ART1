import type { FormFieldProps } from "./FormFieldProps";

export function FormField({ label, children }: FormFieldProps) {
  return (
    <label className="block">
      <span className="block text-ui-base font-semibold text-military-deep">{label}</span>
      {children}
    </label>
  );
}
