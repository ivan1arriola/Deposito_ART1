import type { ComponentPropsWithoutRef } from "react";
import { fieldControlClass } from "./field-control.styles";

export function Textarea({ className, ...props }: ComponentPropsWithoutRef<"textarea">) {
  return (
    <textarea
      {...props}
      className={[fieldControlClass, "resize-y", className].filter(Boolean).join(" ")}
    />
  );
}
