"use client";

import { Children, cloneElement, isValidElement, useId, type ReactElement } from "react";
import type { FormFieldProps } from "./FormFieldProps";

type ControlProps = { "aria-describedby"?: string; "aria-invalid"?: boolean | "true" | "false" };

export function FormField({ label, children, message }: FormFieldProps) {
  const generatedId = useId();
  const messageId = message ? (message.id ?? `${generatedId}-message`) : undefined;
  // Asocia el mensaje al control único sin exigir props duplicadas al llamador.
  const control = Children.count(children) === 1 && isValidElement(children) ? children : null;
  const content =
    control && message
      ? cloneElement(control as ReactElement<ControlProps>, {
          "aria-describedby":
            [(control.props as ControlProps)["aria-describedby"], messageId]
              .filter((id, index, ids) => id && ids.indexOf(id) === index)
              .join(" ") || undefined,
          ...(message.invalid ? { "aria-invalid": "true" as const } : {}),
        })
      : children;

  const field = (
    <label className="block">
      <span className="block text-ui-base font-semibold text-military-deep">{label}</span>
      {content}
    </label>
  );

  if (!message) return field;

  return (
    <div>
      {field}
      <p
        id={messageId}
        className={`mt-1 text-ui-aux ${message.invalid ? "text-status-error" : "text-military-muted"}`}
      >
        {message.text}
      </p>
    </div>
  );
}
