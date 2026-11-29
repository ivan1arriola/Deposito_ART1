import type { FormFieldProps } from "./FormFieldProps";

export function FormField({ label, children, message }: FormFieldProps) {
  const field = (
    <label className="block">
      <span className="block text-ui-base font-semibold text-military-deep">{label}</span>
      {children}
    </label>
  );

  if (!message) return field;

  return (
    <div>
      {field}
      <p
        id={message.id}
        className={`mt-1 text-ui-aux ${message.invalid ? "text-status-error" : "text-military-muted"}`}
      >
        {message.text}
      </p>
    </div>
  );
}
